# Dynamic Captions Studio

Le panneau s’ouvre dans **Studio d’analyse → Dynamic Captions Studio**. Il copie le texte et peut reprendre l’audio du projet dans un espace de travail indépendant. Le navigateur conserve le texte corrigé, les repères et les réglages par projet. Le service conserve les résultats dans `~/.dynamic-captions` et retire ses copies audio à la fin de chaque traitement.

## Démarrage sur Mac

Installe Miniforge pour ton architecture, puis lance ces commandes depuis le dépôt. Le prototype utilise la signature MFA 3.3 avec un dictionnaire distinct.

```sh
conda create -n dom-captions -c conda-forge 'montreal-forced-aligner=3.3' ffmpeg
conda activate dom-captions
mfa model download acoustic french_mfa
mfa model download dictionary french_mfa
mfa model download acoustic english_us_arpa
mfa model download dictionary english_us_arpa
python scripts/captions/worker.py
```

Copie le jeton du terminal dans le panneau. Le service écoute sur `127.0.0.1:8765`. Si tu utilises un aperçu Vercel, ajoute son origine exacte à `CAPTIONS_ORIGINS` avant de lancer le service. Par exemple, `CAPTIONS_ORIGINS='https://mon-apercu.vercel.app,http://localhost:3000' python scripts/captions/worker.py`. Autorise l’accès au réseau local si Chromium le demande. Si le navigateur bloque le loopback depuis HTTPS, ouvre le Studio local sur `http://localhost:3000` avec sa configuration habituelle et sa session privée.

## Aligner un épisode complet

1. Choisis le média complet. Le Studio accepte notamment WAV, MP3, M4A, MP4 et MOV et envoie le fichier directement au moteur local. Le service extrait la première piste audio.
2. Clique sur **Copier la transcription du projet** si le projet dispose de mots horodatés, ou importe un SRT qui couvre le même média. Les repères servent à découper automatiquement les passages pour MFA. Tu peux corriger les mots sans changer les repères. Sans SRT, le moteur accepte le texte brut et tente un alignement d’un seul bloc, une méthode moins adaptée aux épisodes longs.
3. Lance la synchronisation. Le moteur traite les passages, puis réunit les repères en temps absolu sur le média original. Il n’y a pas de plafond de durée ni de taille imposé par le Studio. Le temps et l’espace de travail nécessaires dépendent de ton Mac et du média.
4. Vérifie quelques passages au début, au milieu et à la fin, particulièrement les changements de langue et le vocabulaire de basketball. Corrige les repères nécessaires. Les mots sans repère restent signalés, même quand un passage entier manque.
5. Exporte un seul SRT pour Premiere. JSON et CSV conservent les mots et leurs statuts. TextGrid conserve les intervalles édités. Le TextGrid MFA réuni contient les intervalles d’origine décalés sur l’épisode.

Si tu utilisais la version de 60 secondes, arrête l’ancien processus et relance `python scripts/captions/worker.py` depuis la version mise à jour du dépôt. Colle le jeton affiché dans le terminal dans le panneau.

Les durées de sous-titres sont des cibles. Un sous-titre peut rester sous le minimum lorsqu’il manque de place avant le suivant. Un mot plus long que la durée maximale conserve sa durée entière. Les réglages de présentation et le décalage ne modifient pas les repères source.

## Vocabulaire et passages bilingues

Le profil français associe l’acoustique et le dictionnaire `french_mfa`. Le profil anglais associe les deux modèles `english_us_arpa`. Le prototype choisit un profil par extrait.

Pour le jargon, les noms propres et les emprunts brefs, copie la version du dictionnaire qui correspond au modèle, ajoute des variantes relues par une personne qui connaît la prononciation, puis lance le service avec `CAPTIONS_FR_DICT=/chemin/absolu/lexique-fr.dict`. L’anglais accepte `CAPTIONS_EN_DICT`. Les fichiers doivent utiliser l’inventaire phonétique du modèle sélectionné.

Pour un passage majoritairement dans l’autre langue, traite ce passage avec le profil correspondant en conservant son repère dans Premiere. Un futur traitement d’épisode pourra prendre des plages de langue explicites et appliquer leurs décalages aux résultats MFA. Pour un changement de langue à l’intérieur d’une phrase, vérifie l’alignement à l’écoute et corrige les mots concernés. Un lexique français enrichi peut aider pour les emprunts récurrents.

Documentation officielle [MFA](https://montreal-forced-aligner.readthedocs.io/en/stable/user_guide/workflows/alignment.html), [modèle français](https://mfa-models.readthedocs.io/en/latest/acoustic/French/French%20MFA%20acoustic%20model%20v3_0_0.html) et [modèle anglais](https://mfa-models.readthedocs.io/en/latest/acoustic/English/English%20%28US%29%20ARPA%20acoustic%20model%20v3_0_0.html).
