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

## Valider sur un extrait

1. Coupe une minute maximum dans Premiere. L’audio et la transcription doivent couvrir exactement le même passage et commencer au même repère.
2. Choisis un passage qui contient du français québécois, des pauses, un terme de basketball et un passage en anglais. Vérifie la transcription avant l’alignement.
3. Écoute le début, le milieu et la fin. Clique sur les mots à vérifier, y compris les noms propres et les transitions de langue. Les repères stockés sont exprimés à la milliseconde. La précision réelle reste celle de l’alignement acoustique.
4. Corrige les bornes nécessaires dans le panneau. Le JSON et le CSV gardent chaque mot et son statut. Les SRT et VTT omettent les mots sans repère, signalés à l’écran. Le TextGrid corrigé contient les intervalles édités et les silences. Le TextGrid MFA brut conserve la sortie originale.
5. Importe le SRT sur le même repère que l’extrait dans Premiere. Conserve le fichier de style JSON pour reproduire le lettrage. Vérifie le résultat à l’image dans Premiere avant de passer aux épisodes complets.

Les durées de sous-titres sont des cibles. Un sous-titre peut rester sous le minimum lorsqu’il manque de place avant le suivant. Un mot plus long que la durée maximale conserve sa durée entière. Les réglages de présentation et le décalage ne modifient pas les repères source.

## Vocabulaire et passages bilingues

Le profil français associe l’acoustique et le dictionnaire `french_mfa`. Le profil anglais associe les deux modèles `english_us_arpa`. Le prototype choisit un profil par extrait.

Pour le jargon, les noms propres et les emprunts brefs, copie la version du dictionnaire qui correspond au modèle, ajoute des variantes relues par une personne qui connaît la prononciation, puis lance le service avec `CAPTIONS_FR_DICT=/chemin/absolu/lexique-fr.dict`. L’anglais accepte `CAPTIONS_EN_DICT`. Les fichiers doivent utiliser l’inventaire phonétique du modèle sélectionné.

Pour un passage majoritairement dans l’autre langue, traite ce passage avec le profil correspondant en conservant son repère dans Premiere. Un futur traitement d’épisode pourra prendre des plages de langue explicites et appliquer leurs décalages aux résultats MFA. Pour un changement de langue à l’intérieur d’une phrase, vérifie l’alignement à l’écoute et corrige les mots concernés. Un lexique français enrichi peut aider pour les emprunts récurrents.

Documentation officielle [MFA](https://montreal-forced-aligner.readthedocs.io/en/stable/user_guide/workflows/alignment.html), [modèle français](https://mfa-models.readthedocs.io/en/latest/acoustic/French/French%20MFA%20acoustic%20model%20v3_0_0.html) et [modèle anglais](https://mfa-models.readthedocs.io/en/latest/acoustic/English/English%20%28US%29%20ARPA%20acoustic%20model%20v3_0_0.html).
