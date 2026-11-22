# En Route — contenus audio/vidéo jw.org dans Android Auto

Appli personnelle (usage familial, ne pas publier sur le Play Store).

## Ce qu'elle fait
- **Android Auto** : 4 onglets — Raccourcis, Audio, Vidéos, Bible.
  - Raccourcis : chansons originales, culte matinal, cantiques (chantés / instrumental / réunions),
    chants d'enfants, émissions mensuelles, lectures bibliques théâtrales, représentations théâtrales.
  - Audio / Vidéos : toute l'arborescence de jw.org (celle de JW Library), mise à jour automatiquement.
  - Chaque dossier propose « Tout lire » et « Lecture aléatoire ». Toucher un titre lance toute la
    catégorie à partir de ce titre.
- **En voiture = audio seulement** : la piste vidéo est coupée et la plus petite résolution est
  téléchargée (économie de données). Sur le téléphone, les vidéos s'affichent (jusqu'en 720p).
- **Langues** : toutes les langues de jw.org (bouton « Langue » dans l'appli), ou à la volée à la voix
  (« … en anglais »).
- **Commande vocale** :
  - en voiture : « Ok Google, mets les chansons originales en aléatoire **sur En Route** »
  - dans l'appli : bouton 🎤 Parler (ou taper la phrase).
- **Hors réseau** : les catalogues déjà consultés restent disponibles (cache).

## Phrases reconnues (exemples)
| Phrase | Résultat |
|---|---|
| mets les musiques originales en mode aléatoire | chansons originales, aléatoire |
| mets le culte matinal | cultes matinaux, du plus récent au plus ancien |
| cantique 45 / cantique 45 en instrumental | ce cantique, puis la suite |
| les cantiques au piano | cantiques instrumentaux |
| les chansons originales en anglais | idem, en anglais |
| lis Jean chapitre 3 / la Bible | Bible audio |
| les chants pour enfants | chants d'enfants |
| les représentations théâtrales | drames audio |
| un titre ou un nom de catégorie | recherche approximative |
| « joue En Route » (sans précision) | reprend la dernière écoute |

## Installation
1. Ouvrir le dossier `EnRoute` dans **Android Studio** (version récente), laisser la synchro Gradle
   se faire.
2. Brancher le téléphone (débogage USB activé) → ▶ Run. Ou `Build > Build APK(s)`.
3. **Indispensable pour qu'une appli hors Play Store apparaisse dans Android Auto** :
   - Paramètres du téléphone → Android Auto (ou appli Android Auto) → toucher 10 fois
     « Version » → accepter le mode développeur ;
   - menu ⋮ → Paramètres pour les développeurs → cocher **Sources inconnues** ;
   - débrancher/rebrancher la voiture. « En Route » apparaît dans le lanceur d'applis.

## Architecture
- `PlaybackService` : Media3 `MediaLibraryService` + ExoPlayer (Android Auto, Assistant, notification).
- `Library` : arborescence et transformation des identifiants en files de lecture.
- `voice/VoiceResolver` : interprétation des phrases.
- `data/JwApi` : API publiques utilisées par jw.org
  (`b.jw-cdn.org/apis/mediator/v1` pour les catégories, `apis/pub-media` pour la Bible audio).
- `ui/MainActivity` : interface téléphone (Compose).

## Limites connues
- Android Auto (téléphone projeté) n'autorise pas la vidéo pour les applis tierces : c'est pourquoi
  la voiture reçoit uniquement l'audio.
- La commande vocale d'Android Auto passe par l'Assistant Google / Gemini : il faut dire
  « … sur En Route » pour qu'il envoie la demande à l'appli.
- Les publications lues (périodiques, livres audio) ne sont pas encore incluses — seulement la
  Bible audio et tout le catalogue Audio/Vidéo.
