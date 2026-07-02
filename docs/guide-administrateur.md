# Guide administrateur – Espace Élèves Technologie

Ce guide explique les opérations courantes pour le professeur.

---

## Ajouter une classe

1. Connectez-vous à `/admin`
2. Section **Créer une classe**
3. Renseignez :
   - **Code** : identifiant unique donné aux élèves (ex. `TECHNO-5A-2026`)
   - **Nom** : libellé affiché (ex. « Technologie 5ème A »)
   - **Année scolaire** : ex. `2025-2026`
4. Cliquez **Créer la classe**
5. Communiquez le **code** aux élèves (affiche en classe, ENT, etc.)

---

## Importer la liste d'élèves (CSV)

### Format attendu

```csv
prenom,nom,email
Léa,Martin,lea.martin@college.fr
Hugo,Bernard,
```

- Colonnes obligatoires : `prenom`, `nom`
- Colonne optionnelle : `email`
- Un fichier exemple est fourni : `sample-data/eleves-exemple.csv`

### Procédure

1. Exportez votre liste depuis Pronote, EcoleDirecte ou Excel (en CSV UTF-8)
2. Dans `/admin` → **Importer la liste d'élèves**
3. Sélectionnez le fichier CSV
4. Les élèves apparaîtront dans la liste déroulante à la connexion

---

## Importer un calendrier iCal

Les échéances sont créées automatiquement à partir des événements de votre calendrier.

1. Créez vos rendus comme **événements** dans Google Calendar ou Outlook
2. Récupérez l'**URL secrète iCal** du calendrier
3. Dans `/admin` → collez l'URL → **Synchroniser**
4. Chaque événement `VEVENT` devient une échéance visible par les élèves

### Conseils

- Utilisez des titres clairs : « Rendu – Exercices Scratch »
- Ajoutez une description avec les consignes (visible par les élèves)
- Resynchronisez après chaque modification du calendrier

---

## Verrouiller / débloquer un cours

Les cours sont gérés dans Firestore (collection `courses`). Pour l'instant :

| Champ | Effet |
|-------|-------|
| `locked: true` + `unlockDate` future | Cours masqué jusqu'à la date |
| `locked: false` | Cours visible immédiatement |

*Une interface graphique de gestion des cours sera ajoutée en phase 3.*

Exemple via Firebase Console :

```json
{
  "classId": "ID_DE_LA_CLASSE",
  "title": "Conception 3D",
  "description": "Introduction à Tinkercad",
  "unlockDate": "2026-03-01T08:00:00.000Z",
  "locked": true,
  "schoolYear": "2025-2026",
  "resources": []
}
```

---

## Télécharger les travaux rendus

1. `/admin` → section **Travaux rendus**
2. Cliquez **Télécharger tout (ZIP)**
3. L'archive contient :
   - Un dossier par élève
   - Les fichiers soumis
   - Un fichier `manifest.csv` récapitulatif

---

## Laisser un commentaire ou une note

Via Firebase Console, modifiez un document `submissions` :

```json
{
  "grade": "16/20",
  "comment": "Très bon travail, attention aux finitions.",
  "onTime": true
}
```

L'élève verra ces informations dans son profil → onglet **Travaux rendus**.

---

## Archivage par année scolaire

Chaque soumission et échéance porte un champ `schoolYear`. En fin d'année :

1. Créez une nouvelle classe avec le code de l'année suivante
2. Les anciens travaux restent consultables par les élèves (historique)
3. Exportez les données si besoin (fonctionnalité CSV à venir)

---

## Rappels avant échéance

Les cartes d'échéance s'affichent en **orange** moins de 24 h avant la date limite. Les notifications email nécessitent une extension Firebase ou un service tiers (phase 3).
