# Guide de déploiement – Espace Élèves Technologie

## Prérequis

- Node.js 18+
- Compte [Firebase](https://console.firebase.google.com/) (gratuit)
- Compte [Vercel](https://vercel.com/) (gratuit)
- Git

---

## Étape 1 : Tester en local (mode démo)

```bash
cd frontend
cp .env.example .env.local
# Gardez NEXT_PUBLIC_FIREBASE_API_KEY=demo
npm install
npm run dev
```

Ouvrez http://localhost:3000

- **Code classe** : `TECHNO-5A-2026`
- **Admin** : http://localhost:3000/admin — code `admin-demo`

---

## Étape 2 : Créer le projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. **Créer un projet** → nommez-le (ex. `espace-eleves-techno`)
3. Activez **Firestore Database** (mode production, région `europe-west1`)
4. Activez **Storage** (région `europe-west1`)
5. Activez **Authentication** → méthode **Email/Mot de passe**
6. Créez un utilisateur admin (votre email professionnel)

### Récupérer la configuration web

1. Paramètres du projet → **Vos applications** → icône Web `</>`
2. Enregistrez l'app (ex. `espace-eleves-web`)
3. Copiez l'objet `firebaseConfig`

### Déployer les règles de sécurité

```bash
npm install -g firebase-tools
firebase login
cd backend
firebase use --add   # sélectionnez votre projet
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## Étape 3 : Configurer les variables d'environnement

Dans `frontend/.env.local` :

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=votre-projet.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=votre-projet
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=votre-projet.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
```

Redémarrez le serveur de développement.

---

## Étape 4 : Déployer sur Vercel

### Option A – Interface Vercel

1. Importez le dépôt GitHub sur [vercel.com/new](https://vercel.com/new)
2. **Root Directory** : `frontend`
3. Ajoutez les variables `NEXT_PUBLIC_FIREBASE_*` dans Settings → Environment Variables
4. Déployez

### Option B – CLI

```bash
cd frontend
npx vercel
# Suivez les instructions
npx vercel --prod
```

Votre site sera accessible à `https://votre-projet.vercel.app`

---

## Étape 5 : Première configuration

1. Connectez-vous à `/admin` avec votre compte Firebase
2. **Créez une classe** (ex. `TECHNO-5A-2026`, « Technologie 5ème A », `2025-2026`)
3. **Importez les élèves** via `sample-data/eleves-exemple.csv`
4. **Synchronisez iCal** avec l'URL secrète de votre Google Calendar :
   - Google Calendar → Paramètres du calendrier → **Adresse secrète au format iCal**
5. Distribuez le code classe aux élèves

---

## Obtenir l'URL iCal (Google Calendar)

1. Ouvrez [Google Calendar](https://calendar.google.com)
2. À gauche, survolez votre calendrier « Technologie »
3. ⋮ → **Paramètres et partage**
4. Descendez à **Intégrer le calendrier**
5. Copiez **Adresse secrète au format iCal**

Collez cette URL dans l'interface admin → Synchroniser.

---

## Dépannage

| Problème | Solution |
|----------|----------|
| Erreur index Firestore | Exécutez `firebase deploy --only firestore:indexes` |
| Upload échoue | Vérifiez les règles Storage et la taille du fichier (max 10 Mo) |
| iCal ne se synchronise pas | Vérifiez que l'URL est publique/accessible |
| Page blanche en prod | Vérifiez les variables d'environnement sur Vercel |

---

## Coûts estimés (free tier)

- **Vercel Hobby** : gratuit pour usage scolaire
- **Firebase Spark** : gratuit jusqu'à ~1 Go stockage, 50 000 lectures/jour Firestore
- Pour une classe de 30 élèves, le free tier est largement suffisant
