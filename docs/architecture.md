# Architecture – Espace Élèves Technologie

## Vue d'ensemble

Plateforme Next.js hébergée sur **Vercel**, avec **Firebase** (Firestore, Storage, Auth) pour la persistance et l'authentification administrateur.

```mermaid
flowchart TB
    subgraph Clients
        E[Élève - navigateur]
        P[Professeur - admin]
    end

    subgraph Vercel["Vercel (Next.js 14)"]
        UI[Pages React + Tailwind]
        API[API Routes /api/ical/sync]
    end

    subgraph Firebase
        FA[Firebase Auth - admin]
        FS[(Firestore)]
        ST[Firebase Storage]
    end

    subgraph Externe
        ICAL[Google Calendar / Outlook iCal]
        CSV[Fichier CSV élèves]
    end

    E -->|Code classe + nom| UI
    P -->|Email / mot de passe| FA
    UI --> FS
    UI --> ST
    API --> ICAL
    API --> FS
    P --> CSV
    P --> UI
```

## Flux élève

```mermaid
sequenceDiagram
    participant E as Élève
    participant App as Next.js
    participant DB as Firestore
    participant ST as Storage

    E->>App: Saisit code classe (TECHNO-5A-2026)
    App->>DB: Vérifie classes.code
    DB-->>App: Classe trouvée
    App->>DB: Liste students par classId
    DB-->>App: Liste des noms
    E->>App: Sélectionne son nom
    App->>App: Session localStorage

    E->>App: Soumet fichier + titre
    App->>ST: Upload fichier
    ST-->>App: URL du fichier
    App->>DB: Crée document submissions
    App-->>E: Confirmation visuelle
```

## Flux professeur

```mermaid
sequenceDiagram
    participant P as Professeur
    participant App as Admin
    participant API as API iCal
    participant DB as Firestore

    P->>App: Connexion Firebase Auth
    P->>App: Import CSV élèves
    App->>DB: Écrit students

    P->>App: URL calendrier iCal
    App->>API: POST /api/ical/sync
    API->>API: Parse événements VEVENT
    API->>DB: Upsert deadlines

    P->>App: Télécharger ZIP
    App->>DB: Liste submissions
    App->>App: Génère archive JSZip
```

## Modèle de données Firestore

| Collection   | Champs principaux |
|-------------|-------------------|
| `classes`   | code, name, schoolYear, createdAt |
| `students`  | classId, firstName, lastName, email |
| `courses`   | classId, title, description, unlockDate, locked, resources |
| `deadlines` | classId, title, dueDate, source, icalUid, schoolYear |
| `submissions` | studentId, classId, fileName, fileUrl, submittedAt, grade, comment |
| `settings`  | icalUrl, lastIcalSync |

## Choix techniques

| Composant | Choix | Justification |
|-----------|-------|---------------|
| Frontend | Next.js 14 App Router | Déploiement Vercel natif, SSR/API intégrées |
| Style | Tailwind CSS | Rapide, responsive, palette sobre |
| Backend | Firebase | Free tier généreux, Auth + DB + Storage unifiés |
| Hébergement | Vercel | Zero-config pour Next.js, HTTPS gratuit |
| iCal | `ical` npm | Parse .ics côté serveur |
| CSV | `papaparse` | Import élèves simple |
| ZIP | `jszip` + `file-saver` | Téléchargement groupé des travaux |

## Sécurité

- **Élèves** : pas de compte Firebase ; session locale après validation code + nom.
- **Cours verrouillés** : `locked: true` + `unlockDate` future → contenu masqué côté client.
- **Travaux** : chaque élève ne voit que ses propres soumissions (filtrage par `studentId`).
- **Admin** : Firebase Auth email/password ; règles Firestore restreignent l'écriture.
- **Fichiers** : limite 10 Mo, types MIME contrôlés dans les règles Storage.

## Plan de développement (phases)

### Phase 1 – Fondations (actuelle)
- [x] Structure projet (`/frontend`, `/backend`, `/docs`)
- [x] Page d'accueil (cours + échéances)
- [x] Connexion élève (code + nom)
- [x] Soumission de travaux avec confirmation
- [x] Profil avec onglets
- [x] Admin de base (import CSV, sync iCal, ZIP)
- [x] Mode démo sans Firebase

### Phase 2 – Production Firebase
- [ ] Configurer projet Firebase réel
- [ ] Déployer règles Firestore/Storage
- [ ] Créer index composites
- [ ] Déployer sur Vercel avec variables d'environnement

### Phase 3 – Fonctionnalités avancées
- [ ] Commentaires et notes sur les travaux
- [ ] Badges « Travail rendu à l'heure »
- [ ] Rappels 24 h avant échéance (email via Firebase Extensions ou Resend)
- [ ] Export CSV des soumissions
- [ ] Service Worker pour cache hors-ligne

### Phase 4 – Qualité
- [ ] Tests E2E (Playwright)
- [ ] Accessibilité (contraste, navigation clavier)
- [ ] Archivage automatique par année scolaire
