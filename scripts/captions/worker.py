"""Loopback MFA job service. Run inside the MFA Conda environment."""
import base64
import binascii
from concurrent.futures import ThreadPoolExecutor
from difflib import SequenceMatcher
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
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
MAX_AUDIO = 25 * 1024 * 1024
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


def run(job, args, timeout):
    completed = subprocess.run(args, capture_output=True, text=True, timeout=timeout, cwd=job)
    if completed.returncode:
        raise RuntimeError((completed.stderr.strip() or completed.stdout.strip())[-2200:]
                           or f"{args[0]} returned {completed.returncode}")


def align(job, transcript, profile):
    try:
        write_state(job, stage="converting", progress=15)
        wav = job / "sample.wav"
        run(job, ["ffmpeg", "-nostdin", "-v", "error", "-i", "input.audio",
                  "-t", "60.5", "-vn", "-ac", "1", "-ar", "16000",
                  "-c:a", "pcm_s16le", str(wav)], 45)
        with wave.open(str(wav)) as audio:
            duration_ms = round(audio.getnframes() * 1000 / audio.getframerate())
        if not 1 <= duration_ms <= 60000:
            raise ValueError("Choisis un extrait audio de 60 secondes maximum et sa transcription exacte.")
        label = job / "sample.lab"
        label.write_text(transcript, encoding="utf-8")
        acoustic, dictionary = PROFILES[profile]
        write_state(job, stage="aligning", progress=40)
        grid_path = job / "sample.TextGrid"
        run(job, ["mfa", "align_one", str(wav), str(label), dictionary, acoustic,
                  str(grid_path)], 360)
        write_state(job, stage="reading", progress=85)
        from praatio import textgrid
        grid = textgrid.openTextgrid(str(grid_path), includeEmptyIntervals=False)
        tier = next(name for name in grid.tierNames if name.lower() == "words" or name.lower().endswith(" - words"))
        words = aligned_words(transcript, grid.getTier(tier).entries, duration_ms)
        write_state(job, stage="done", progress=100, result={
            "id": job.name, "transcript": transcript, "duration": duration_ms, "profile": profile,
            "words": words, "textGrid": grid_path.read_text(encoding="utf-8-sig"),
        })
    except Exception as exc:
        write_state(job, stage="error", progress=0, error=f"{type(exc).__name__}: {exc}")
    finally:
        for filename in ("input.audio", "sample.wav", "sample.lab"):
            (job / filename).unlink(missing_ok=True)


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
        if self.path != "/jobs":
            self.reply(404, {"error": "Route inconnue."})
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 1 <= size <= (MAX_AUDIO * 4 // 3 + 30000):
                raise ValueError("Fichier audio trop volumineux.")
            data = json.loads(self.rfile.read(size))
            transcript, profile = data["transcript"], data["profile"]
            if not isinstance(transcript, str) or not transcript.strip() or len(transcript) > 12000:
                raise ValueError("Transcription vide ou trop longue.")
            if not isinstance(profile, str) or profile not in PROFILES:
                raise ValueError("Profil MFA inconnu.")
            audio = base64.b64decode(data["audio"], validate=True)
            if not 1 <= len(audio) <= MAX_AUDIO:
                raise ValueError("Fichier audio vide ou trop volumineux.")
        except (ValueError, TypeError, KeyError, binascii.Error) as exc:
            self.reply(400, {"error": str(exc)})
            return
        job = ROOT / uuid4().hex
        job.mkdir(mode=0o700)
        (job / "input.audio").write_bytes(audio)
        write_state(job, stage="queued", progress=5)
        POOL.submit(align, job, transcript, profile)
        self.reply(202, {"id": job.name})


if __name__ == "__main__":
    os.umask(0o077)
    ROOT.mkdir(mode=0o700, parents=True, exist_ok=True)
    port = int(os.environ.get("CAPTIONS_PORT", "8765"))
    print(f"Dynamic Captions | http://127.0.0.1:{port} | Jeton : {TOKEN}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
