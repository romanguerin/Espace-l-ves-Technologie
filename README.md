# Espace Élèves – Technologie

Plateforme éducative simple et intuitive pour les cours de technologie au collège (11–15 ans). Permet aux élèves de consulter les cours, respecter les échéances et soumettre leurs travaux ; au professeur de gérer les classes, importer les listes d'élèves et télécharger les rendus.

**Stack :** Next.js 14 · Tailwind CSS · Firebase (Firestore, Storage, Auth) · Vercel

---

## Structure du projet

```
├── frontend/          # Application Next.js (pages, composants, API)
├── backend/           # Règles Firebase, index Firestore
├── docs/              # Architecture, déploiement, guide admin
├── sample-data/       # CSV élèves et calendrier iCal d'exemple
└── README.md
```

---

## Démarrage rapide (mode démo)

```bash
cd frontend
cp .env.example .env.local   # garde NEXT_PUBLIC_FIREBASE_API_KEY=demo
npm install
npm run dev
```

| Rôle | URL | Identifiants |
|------|-----|--------------|
| Élève | http://localhost:3000/connexion | Code : `TECHNO-5A-2026` puis choisir un nom |
| Admin | http://localhost:3000/admin | Code : `admin-demo` |

---

## Fonctionnalités

### Élèves
- Connexion par **code de classe** + sélection du nom
- Page d'accueil : cours et prochaines échéances
- **Soumettre un travail** (fichier PDF, image, code, ZIP — max 10 Mo)
- Confirmation visuelle : « Travail soumis avec succès »
- **Profil** avec onglets : Travaux rendus / Échéances / Ressources

### Professeur
- Interface `/admin` protégée
- Création de classes
- Import CSV des élèves
- Synchronisation iCal (Google Calendar, Outlook)
- Téléchargement groupé des travaux en **ZIP**
- Cours verrouillables jusqu'à une date de déblocage

---

## Déploiement en production (Vercel + Firebase)

**Guide complet : [docs/vercel-firebase-setup.md](docs/vercel-firebase-setup.md)**

Résumé en 4 étapes :

1. Créer un projet Firebase (Firestore + Storage + Auth)
2. `firebase deploy` depuis `/backend` (règles de sécurité)
3. `npm run seed` pour créer la classe et les élèves
4. Importer le dépôt sur [vercel.com/new](https://vercel.com/new) + ajouter les 7 variables d'environnement

| Variable | Où la trouver |
|----------|---------------|
| `NEXT_PUBLIC_FIREBASE_*` (×6) | Firebase → Paramètres → App Web |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Firebase → Comptes de service → Clé privée |

---

## Documentation

| Document | Contenu |
|----------|---------|
| [docs/architecture.md](docs/architecture.md) | Diagrammes Mermaid, modèle de données, plan de développement |
| [docs/deployment.md](docs/deployment.md) | Guide pas à pas Firebase + Vercel |
| [docs/guide-administrateur.md](docs/guide-administrateur.md) | Classes, CSV, iCal, téléchargements |

---

## Exemple CSV élèves

Fichier : `sample-data/eleves-exemple.csv`

```csv
prenom,nom,email
Léa,Martin,lea.martin@college.fr
Hugo,Bernard,
```

---

## Parser iCal (extrait)

Le parsing est implémenté dans `frontend/src/lib/ical-parser.ts` :

```typescript
import ical from "ical";

export function parseICalContent(icalContent: string) {
  const parsed = ical.parseICS(icalContent);
  const events = [];

  for (const key of Object.keys(parsed)) {
    const item = parsed[key];
    if (item?.type !== "VEVENT") continue;
    events.push({
      uid: item.uid,
      title: item.summary,
      start: new Date(item.start),
      description: item.description,
    });
  }
  return events;
}
```

Un calendrier d'exemple est fourni : `sample-data/calendrier-exemple.ics`

---

## Licence

Projet éducatif — usage libre en contexte scolaire.
