# Déploiement Vercel + Firebase (mode réel)

Guide pas à pas pour mettre en ligne la plateforme avec un vrai backend Firebase.

**Durée estimée : ~20 minutes** | **Coût : 0 €** (offres gratuites Firebase + Vercel)

---

## Vue d'ensemble

| Composant | Rôle |
|-----------|------|
| **Vercel** | Héberge le site Next.js (frontend + API) |
| **Firebase Firestore** | Base de données (classes, élèves, travaux) |
| **Firebase Storage** | Stockage des fichiers rendus |
| **Firebase Auth** | Connexion professeur uniquement |

---

## Étape 1 — Créer le projet Firebase (5 min)

1. Ouvrez [console.firebase.google.com](https://console.firebase.google.com/)
2. **Créer un projet** → nom : `espace-eleves-techno`
3. Activez les services :

| Service | Comment |
|---------|---------|
| **Firestore** | Créer une base → mode **production** → région `europe-west1` |
| **Storage** | Commencer → région `europe-west1` |
| **Authentication** | Méthode **E-mail/Mot de passe** → Activer |

4. **Compte professeur** : Authentication → Utilisateurs → Ajouter → votre e-mail + mot de passe

### Clés de configuration

**A. Config web (publique)**  
Paramètres → Vos applications → `</>` Web → enregistrez l'app → copiez les 6 valeurs `firebaseConfig`

**B. Clé de service (secrète, pour le serveur)**  
Paramètres → Comptes de service → **Générer une nouvelle clé privée** → téléchargez le fichier `.json`

---

## Étape 2 — Déployer les règles Firebase (2 min)

```bash
npm install -g firebase-tools
firebase login
cd backend
cp .firebaserc.example .firebaserc
# Éditez .firebaserc : remplacez VOTRE_PROJECT_ID_FIREBASE
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## Étape 3 — Initialiser les données (2 min)

```bash
# Collez le contenu du fichier JSON de service account :
export FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'

npm run seed
```

Cela crée :
- La classe `TECHNO-5A-2026`
- 10 élèves d'exemple
- 1 cours et 2 échéances

---

## Étape 4 — Déployer sur Vercel (5 min)

### Option A — Interface web (recommandé)

1. Allez sur [vercel.com/new](https://vercel.com/new)
2. Importez le dépôt GitHub `Espace-l-ves-Technologie`
3. **Root Directory** : laissez vide (le `vercel.json` à la racine gère tout)
4. **Environment Variables** — ajoutez :

| Variable | Valeur |
|----------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | clé API Firebase |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `xxx.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | id du projet |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `xxx.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | numéro |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | id app web |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | **tout le JSON** du compte de service (1 ligne) |

5. Cliquez **Deploy**

### Option B — Ligne de commande

```bash
npm install -g vercel
vercel login
vercel --prod
# Ajoutez les variables via : vercel env add
```

---

## Étape 5 — Vérifier le déploiement

1. Ouvrez `https://votre-projet.vercel.app`
2. **Élève** : Connexion → `TECHNO-5A-2026` → choisir un nom → soumettre un fichier test
3. **Professeur** : `/admin` → connectez-vous avec votre e-mail Firebase → vérifiez que le travail apparaît

---

## Domaine personnalisé (optionnel)

Vercel → Settings → Domains → ajoutez `techno.votre-college.fr`

---

## Dépannage

| Problème | Solution |
|----------|----------|
| Page blanche | Vérifiez les 7 variables sur Vercel → redéployez |
| « Backend Firebase non configuré » | Ajoutez `FIREBASE_SERVICE_ACCOUNT_JSON` |
| Élève ne voit pas ses travaux | Vérifiez que `FIREBASE_SERVICE_ACCOUNT_JSON` est bien défini |
| Sync calendrier échoue | Connectez-vous d'abord en tant que prof sur `/admin` |
| Erreur index Firestore | `firebase deploy --only firestore:indexes` |
| Upload fichier échoue | Vérifiez Storage activé + règles déployées |

---

## Architecture en production

```
Navigateur élève ──► Vercel (Next.js)
                         │
                         ├──► Firebase Firestore (lecture classes/élèves)
                         ├──► Firebase Storage (upload fichiers)
                         └──► API /api/student/submissions (lecture travaux)

Navigateur prof ──► Vercel
                         │
                         ├──► Firebase Auth (connexion)
                         ├──► Firestore (gestion directe)
                         └──► API /api/ical/sync (sync calendrier)
```

---

## Mise à jour du site

Chaque push sur GitHub redéploie automatiquement si Vercel est connecté au dépôt.

```bash
git push origin main
```
