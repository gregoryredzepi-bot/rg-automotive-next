# RG Automotive — Next.js API Server

Serveur Next.js qui expose deux endpoints utilisés par le widget chat et le formulaire dépôt-vente de RG Automotive.

## Endpoints

| Méthode | Route | Usage |
|---------|-------|-------|
| `POST` | `/api/lead` | Reçoit un lead (formulaire ou handoff chat) → envoie un email |
| `POST` | `/api/chat` | Proxy vers Claude API avec streaming SSE |

---

## Développement local

### 1. Installer les dépendances

```bash
cd rg-automotive-next
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp .env.local.example .env.local
```

Éditez `.env.local` :

```env
ANTHROPIC_API_KEY=sk-ant-...
GMAIL_USER=votreadresse@gmail.com
GMAIL_PASS=xxxx xxxx xxxx xxxx
LEAD_EMAIL=hello@rgautomotive.ch
```

> **Gmail App Password** : activez la validation en 2 étapes sur votre compte Google,
> puis créez un mot de passe d'application sur [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).

### 3. Lancer le serveur

```bash
npm run dev
# → http://localhost:3000
```

---

## Déploiement sur Vercel

### Méthode 1 — Interface web (recommandée)

1. Poussez ce dossier sur GitHub :
   ```bash
   git init
   git add .
   git commit -m "init rg-automotive-next"
   gh repo create rg-automotive-next --private --push --source=.
   ```

2. Sur [vercel.com](https://vercel.com) → **Add New Project** → importez le dépôt GitHub.

3. Dans **Settings → Environment Variables**, ajoutez :
   | Clé | Valeur |
   |-----|--------|
   | `ANTHROPIC_API_KEY` | `sk-ant-...` |
   | `GMAIL_USER` | `votreadresse@gmail.com` |
   | `GMAIL_PASS` | `xxxx xxxx xxxx xxxx` |
   | `LEAD_EMAIL` | `hello@rgautomotive.ch` |

4. Cliquez **Deploy**. Vercel détecte automatiquement Next.js.

### Méthode 2 — CLI Vercel

```bash
npm i -g vercel
vercel login
vercel --prod
```

Renseignez les variables d'environnement quand Vercel les demande, ou ajoutez-les ensuite via le dashboard.

---

## Mise à jour des widgets après déploiement

Une fois déployé, remplacez `localhost:3000` par votre URL Vercel dans les fichiers clients :

### `odoo_widget.html` — widget chat

```js
// Remplacer dans le fetch de notifyHandoff()
fetch('http://localhost:5001/handoff', ...)
// → devient :
fetch('https://votre-projet.vercel.app/api/lead', ...)

// Remplacer dans sendToAPI()
fetch('https://api.anthropic.com/v1/messages', ...)
// → devient :
fetch('https://votre-projet.vercel.app/api/chat', ...)
```

> Avec `/api/chat`, la clé Anthropic n'est plus exposée côté client.

### `depot_vente_form.html` — formulaire

```js
// Remplacer dans le fetch de soumission
fetch('http://localhost:5001/lead', ...)
// → devient :
fetch('https://votre-projet.vercel.app/api/lead', ...)
```

---

## Structure du projet

```
rg-automotive-next/
├── app/
│   ├── layout.js
│   ├── page.js
│   └── api/
│       ├── chat/route.js     ← Claude streaming SSE
│       └── lead/route.js     ← Email Gmail SMTP
├── lib/
│   └── agent-prompt.js       ← System prompt RG Automotive
├── .env.local.example
├── .gitignore
├── next.config.mjs
├── package.json
└── README.md
```

---

## Format des requêtes

### `POST /api/chat`

```json
{
  "messages": [
    { "role": "user", "content": "Bonjour, je veux vendre ma voiture." }
  ]
}
```

**Réponse** : `text/event-stream` (SSE)
```
data: {"text":"Bonjour"}
data: {"text":" !"}
data: [DONE]
```

### `POST /api/lead` — formulaire dépôt-vente

```json
{
  "source": "formulaire depot-vente",
  "prenom": "Jean",
  "nom": "Dupont",
  "mobile": "+41 79 123 45 67",
  "email": "jean@exemple.ch",
  "marque": "BMW",
  "modele": "Série 3",
  "annee": "2019-06",
  "km": "85000",
  "transmission": "Automatique",
  "carburant": "Essence",
  "leasing": "Non",
  "frais": "Aucun",
  "remarques": ""
}
```

### `POST /api/lead` — handoff widget chat

```json
{
  "vehicle": "BMW Série 3",
  "name": "Jean Dupont",
  "phone": "+41 79 123 45 67",
  "price": "CHF 28 000",
  "transcript": "PROSPECT: ...\nAGENT RG: ..."
}
```

**Réponse** (les deux cas) :
```json
{ "status": "ok", "email": true }
```
