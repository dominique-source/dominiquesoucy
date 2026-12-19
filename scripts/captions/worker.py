"""Loopback MFA job service. Run inside the MFA Conda environment."""
from array import array
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import shutil
import sys
import secrets
import subprocess
import unicodedata
from uuid import uuid4
import wave

ROOT = Path(os.environ.get("CAPTIONS_JOBS", Path.home() / ".dynamic-captions")).expanduser()
TOKEN = os.environ.get("CAPTIONS_TOKEN") or secrets.token_urlsafe(24)
ORIGINS = set(os.environ.get("CAPTIONS_ORIGINS",
    "https://dominiquesoucy.com,https://www.dominiquesoucy.com,http://localhost:3000,http://127.0.0.1:3000").split(","))
PROFILES = {
    "fr": ("french_mfa", os.environ.get("CAPTIONS_FR_DICT", "french_mfa")),
    "en": ("english_us_arpa", os.environ.get("CAPTIONS_EN_DICT", "english_us_arpa")),
}
POOL = ThreadPoolExecutor(max_workers=1)


def normalize(text):
    return "".join(c for c in unicodedata.normalize("NFC", text).lower() if c.isalnum())


def aligned_words(transcript, intervals, duration_ms):
    """Map exact normalized character spans only, using whole MFA intervals."""
    words = [{"text": word, "start": None, "end": None, "status": "unmatched"}
             for word in transcript.split()]
    intervals = [row for row in intervals if row[2].strip().lower() not in {"", "<eps>", "<sil>", "sil"}]
    expected = [normalize(word["text"]) for word in words]
    observed = [normalize(row[2]) if not re.fullmatch(r"<[^>]+>|\[[^\]]+\]", row[2]) else "�"
                for row in intervals]
    def assign(word, first, last):
        begin = round(intervals[first][0] * 1000)
        finish = round(intervals[last][1] * 1000)
        if 0 <= begin < finish <= duration_ms:
            word.update(start=begin, end=finish, status="aligned")

    spoken = [(word, token) for word, token in zip(words, expected) if token]
    for word, token in zip(words, expected):
        if not token:
            word["status"] = "punctuation"
    if len(spoken) == len(observed) and all(
        token == label or label == "�" for (_, token), label in zip(spoken, observed)
    ):
        for index, ((word, token), label) in enumerate(zip(spoken, observed)):
            if token == label:
                assign(word, index, index)
        return words

    spans = {}
    pos = 0
    for i, token in enumerate(observed):
        if token:
            spans[pos] = i
            pos += len(token)
    ends = {}
    pos = 0
    for i, token in enumerate(observed):
        if token:
            pos += len(token)
            ends[pos] = i
    left, right = "".join(expected), "".join(observed)
    matcher = SequenceMatcher(None, left, right, autojunk=False)
    blocks = matcher.get_matching_blocks()
    pos = 0
    block_index = 0
    for word, token in zip(words, expected):
        start, end = pos, pos + len(token)
        pos = end
        if not token:
            continue
        while blocks[block_index].size and blocks[block_index].a + blocks[block_index].size <= start:
            block_index += 1
        match = blocks[block_index]
        if not (match.a <= start and end <= match.a + match.size):
            continue
        first, last = match.b + start - match.a, match.b + end - match.a
        if first not in spans or last not in ends:
            continue
        # A repeated token in a shifted matching block is ambiguous.
        if left != right and (left.count(token) > 1 or right.count(token) > 1):
            continue
        assign(word, spans[first], ends[last])
    return words


def write_state(job, **state):
    tmp = job / "state.tmp"
    tmp.write_text(json.dumps(state, ensure_ascii=False), encoding="utf-8")
    tmp.replace(job / "state.json")


def run(job, args):
    path = job / "engine.log"
    with path.open("ab") as log:
        completed = subprocess.run(args, stdout=log, stderr=subprocess.STDOUT, cwd=job)
    if completed.returncode:
        with path.open("rb") as log:
            log.seek(max(0, path.stat().st_size - 2800))
            detail = log.read().decode(errors="replace").strip()
        raise RuntimeError(detail or f"{args[0]} returned {completed.returncode}")


TIME = r"\d{2,}:[0-5]\d:[0-5]\d[,.]\d{3}"
CUE = re.compile(rf"^({TIME})\s+-->\s+({TIME})(?:\s+.*)?$")


def time_ms(value):
    h, m, s, ms = map(int, re.split(r"[:,.]", value))
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def segments_for(transcript, duration):
    """Use supplied SRT bounds as coarse windows, never as word timings."""
    if "-->" not in transcript:
        return [(0, duration, transcript)], False
    segments = []
    for block in re.split(r"\n\s*\n", transcript.replace("\r\n", "\n").strip()):
        lines = block.splitlines()
        if lines and lines[0].strip().isdigit():
            lines.pop(0)
        cue = CUE.fullmatch(lines[0].strip()) if lines else None
        if not cue or not " ".join(lines[1:]).strip():
            raise ValueError("Bloc SRT invalide. Conserve les repères et sépare les blocs par une ligne vide.")
        start, end = map(time_ms, cue.groups())
        if not 0 <= start < min(end, duration) or end > duration + 1000:
            raise ValueError("Les repères SRT dépassent la durée du média.")
        start, end = max(0, start - 120), min(duration, end + 120)
        label = "\n".join(lines[1:])
        if segments and start < segments[-1][0]:
            raise ValueError("Place les blocs SRT en ordre chronologique.")
        if segments and (start < segments[-1][1] or
                         (start - segments[-1][1] < 1500 and end - segments[-1][0] <= 30000)):
            first, last, previous = segments[-1]
            # Split dense SRT windows at the midpoint of padding rather than
            # combining every adjacent cue into a single long utterance.
            if start < last and end - first > 30000 and last - start <= 240 and end > last:
                boundary = (start + last) // 2
                segments[-1] = (first, boundary, previous)
                segments.append((boundary, end, label))
            else:
                segments[-1] = (first, max(last, end), previous + "\n" + label)
        else:
            segments.append((start, end, label))
    return segments, True


def write_segment(pcm, target, start, end):
    pcm.seek(start * 32)
    remaining = (end - start) * 32
    with wave.open(str(target), "wb") as wav:
        wav.setparams((1, 2, 16000, 0, "NONE", "not compressed"))
        while remaining:
            data = pcm.read(min(1024 * 1024, remaining))
            if not data:
                raise ValueError("La piste audio s’est terminée pendant la conversion.")
            wav.writeframesraw(data)
            remaining -= len(data)


def waveform(pcm, duration):
    peaks = []
    for i in range(320):
        pcm.seek((i * duration // 320) * 32)
        samples = array("h", pcm.read(4096))
        if sys.byteorder != "little":
            samples.byteswap()
        peaks.append(round(max(map(abs, samples), default=0) / 32768, 4))
    return peaks


def align(job, transcript, profile):
    try:
        from praatio import textgrid

        write_state(job, stage="converting", progress=12)
        raw = job / "audio.pcm"
        run(job, ["ffmpeg", "-nostdin", "-v", "error", "-i", "input.audio",
                  "-map", "0:a:0", "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", str(raw)])
        duration = raw.stat().st_size // 32
        if not duration:
            raise ValueError("Aucune piste audio exploitable.")
        segments, anchored = segments_for(transcript, duration)
        corpus = job / "corpus"
        corpus.mkdir()
        with raw.open("rb") as pcm:
            peaks = waveform(pcm, duration)
            for index, (start, end, label) in enumerate(segments):
                stem = f"part-{index:06d}"
                write_segment(pcm, corpus / f"{stem}.wav", start, end)
                (corpus / f"{stem}.lab").write_text(label, encoding="utf-8")
        raw.unlink()
        (job / "input.audio").unlink()
        acoustic, dictionary = PROFILES[profile]
        output = job / "output"
        output.mkdir()
        temporary = str(job / "mfa")
        write_state(job, stage="aligning", progress=40, segments=len(segments))
        try:
            if anchored:
                run(job, ["mfa", "align", "--clean", "--temporary_directory", temporary,
                          str(corpus), dictionary, acoustic, str(output)])
            else:
                run(job, ["mfa", "align_one", "--temporary_directory", temporary,
                          str(corpus / "part-000000.wav"), str(corpus / "part-000000.lab"),
                          dictionary, acoustic, str(output / "part-000000.TextGrid")])
        except RuntimeError as error:
            if not anchored:
                raise RuntimeError(f"{error}\nPour un épisode long, utilise la transcription horodatée du projet ou un SRT.") from error
            raise
        grids = {file.stem: file for file in output.rglob("*.TextGrid")}
        if not grids:
            raise RuntimeError("MFA n’a produit aucun TextGrid. Vérifie la concordance entre le média et le texte.")

        write_state(job, stage="reading", progress=85)
        words, tiers, failures = [], {}, 0
        for index, (start, end, label) in enumerate(segments):
            file = grids.get(f"part-{index:06d}")
            intervals = []
            if file:
                grid = textgrid.openTextgrid(str(file), includeEmptyIntervals=False)
                for name in grid.tierNames:
                    entries = grid.getTier(name).entries
                    tier = name.lower().split(" - ")[-1]
                    if tier == "words":
                        intervals = entries
                    tiers.setdefault(tier, []).extend(
                        (a + start / 1000, b + start / 1000, token)
                        for a, b, token in entries if 0 <= a < b <= (end - start) / 1000
                    )
            if not intervals:
                failures += 1
            aligned = aligned_words(label, intervals, end - start)
            for word in aligned:
                if word["start"] is not None:
                    word["start"] += start
                    word["end"] += start
            words.extend(aligned)
        merged = textgrid.Textgrid(0, duration / 1000)
        for name, entries in tiers.items():
            merged.addTier(textgrid.IntervalTier(name, entries, 0, duration / 1000))
        grid_path = job / "episode.TextGrid"
        merged.save(str(grid_path), format="long_textgrid", includeBlankSpaces=True)
        write_state(job, stage="done", progress=100, result={
            "id": job.name, "transcript": transcript, "duration": duration, "profile": profile,
            "words": words, "waveform": peaks, "segments": len(segments), "failedSegments": failures,
            "textGrid": grid_path.read_text(encoding="utf-8-sig"),
        })
    except Exception as exc:
        write_state(job, stage="error", progress=0, error=f"{type(exc).__name__}: {exc}")
    finally:
        for name in ("input.audio", "audio.pcm", "request.json"):
            (job / name).unlink(missing_ok=True)
        for name in ("corpus", "mfa", "output"):
            shutil.rmtree(job / name, ignore_errors=True)


class Handler(BaseHTTPRequestHandler):
    def reply(self, status, data=None):
        self.send_response(status)
        origin = self.headers.get("Origin")
        if origin in ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
        if self.headers.get("Access-Control-Request-Private-Network") == "true" and origin in ORIGINS:
            self.send_header("Access-Control-Allow-Private-Network", "true")
        if data is None:
            self.end_headers()
            return
        payload = json.dumps(data, ensure_ascii=False).encode()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def allowed(self):
        if self.headers.get("Host") != f"127.0.0.1:{self.server.server_port}" or (
            self.headers.get("Origin") and self.headers["Origin"] not in ORIGINS
        ):
            self.reply(403, {"error": "Origin or host not allowed"})
            return False
        if not secrets.compare_digest(self.headers.get("Authorization") or "", "Bearer " + TOKEN):
            self.reply(401, {"error": "Jeton du moteur local invalide."})
            return False
        return True

    def do_OPTIONS(self):
        self.reply(204 if self.headers.get("Origin") in ORIGINS else 403)

    def do_GET(self):
        if not self.allowed():
            return
        found = re.fullmatch(r"/jobs/([0-9a-f]{32})", self.path)
        if found:
            state = ROOT / found[1] / "state.json"
            if state.is_file():
                self.reply(200, json.loads(state.read_text(encoding="utf-8")))
                return
        self.reply(404, {"error": "Analyse introuvable."})

    def do_POST(self):
        if not self.allowed():
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if size <= 0:
                raise ValueError("Requête vide.")
            if self.path == "/jobs":
                data = json.loads(self.rfile.read(size))
                transcript, profile = data["transcript"], data["profile"]
                if not isinstance(transcript, str) or not transcript.strip():
                    raise ValueError("Transcription vide.")
                if not isinstance(profile, str) or profile not in PROFILES:
                    raise ValueError("Profil MFA inconnu.")
                job = ROOT / uuid4().hex
                job.mkdir(mode=0o700)
                (job / "request.json").write_text(json.dumps([transcript, profile]), encoding="utf-8")
                write_state(job, stage="uploading", progress=0)
                self.reply(201, {"id": job.name})
                return
            route = re.fullmatch(r"/jobs/([0-9a-f]{32})/audio", self.path)
            if not route or not (ROOT / route[1] / "request.json").is_file():
                self.reply(404, {"error": "Analyse introuvable. Relance le moteur à jour."})
                return
            job = ROOT / route[1]
            transcript, profile = json.loads((job / "request.json").read_text(encoding="utf-8"))
            try:
                upload = (job / "input.audio").open("xb")
            except FileExistsError:
                self.reply(409, {"error": "Ce média est déjà en cours de transfert ou d’analyse."})
                return
            try:
                with upload:
                    while size:
                        chunk = self.rfile.read(min(size, 1024 * 1024))
                        if not chunk:
                            raise ValueError("Le transfert a été interrompu.")
                        upload.write(chunk)
                        size -= len(chunk)
            except (ValueError, OSError):
                (job / "input.audio").unlink(missing_ok=True)
                raise
            write_state(job, stage="queued", progress=5)
            POOL.submit(align, job, transcript, profile)
            self.reply(202, {"id": job.name})
        except (ValueError, TypeError, KeyError, OSError) as exc:
            self.reply(400, {"error": str(exc)})

if __name__ == "__main__":
    os.umask(0o077)
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    port = int(os.environ.get("CAPTIONS_PORT", "8765"))
    print(f"Dynamic Captions | http://127.0.0.1:{port} | Jeton : {TOKEN}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
