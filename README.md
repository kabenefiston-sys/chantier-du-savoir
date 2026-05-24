# 🏗️ Chantier du Savoir

Apprends le génie civil et le bâtiment chaque jour. PWA installable sur iPad / iPhone / Android.

---

## ✨ Ce qui est inclus

- 🎨 **Branding complet** : logo SVG custom, icônes iOS toutes tailles (120, 152, 167, 180, 192, 512, 1024)
- 📱 **PWA installable** : `manifest.json`, service worker, mode standalone plein écran
- 🍎 **iOS optimisé** : `apple-touch-icon`, safe areas, `apple-mobile-web-app-capable`, splash écran, status bar transparente
- 🌙 **Thème bleu nuit premium** : design system avec tokens, polices Plus Jakarta Sans, animations fluides
- 🧠 **5 leçons/jour** avec révision espacée (Anki-like, 3j → 7j → 21j → 60j)
- 💼 **3 idées business RDC** (USD) avec break-even et plans détaillés
- 💬 Chat IA contextuel par fait
- 🔥 Streak quotidien

---

## 🚀 Déploiement en 5 minutes (Vercel — gratuit)

Pour que **"Ajouter à l'écran d'accueil"** fonctionne vraiment (plein écran, sans barre Safari, icône custom), l'app doit être servie via HTTPS sur une vraie URL. Voici la méthode la plus simple :

### Étape 1 — Installer Node.js
Si pas déjà installé : https://nodejs.org (LTS).

### Étape 2 — Tester localement
```bash
cd chantier-pwa
npm install
npm run dev
```
Puis ouvre `http://localhost:5173` dans ton navigateur.

### Étape 3 — Builder pour la prod
```bash
npm run build
```
Cela crée un dossier `dist/` avec tout ce qu'il faut.

### Étape 4 — Déployer sur Vercel (gratuit)

**Option A — Via GitHub (recommandé) :**
1. Crée un compte GitHub gratuit
2. Push ce dossier dans un nouveau repo
3. Va sur https://vercel.com → "Import Project" → choisis ton repo
4. Vercel détecte Vite automatiquement → "Deploy"
5. Tu obtiens une URL type `https://chantier-du-savoir.vercel.app`

**Option B — Via Vercel CLI :**
```bash
npm install -g vercel
vercel
```
Suis les questions, l'URL est créée en 30 secondes.

### Étape 5 — Installer sur iPad / iPhone
1. Ouvre l'URL Vercel dans **Safari** (pas Chrome — iOS exige Safari pour les PWA)
2. Appuie sur le bouton **Partager** (📤 en bas de l'écran)
3. Choisis **"Sur l'écran d'accueil"**
4. L'app apparaît avec ton logo, plein écran, sans barre Safari ✅

---

## 🔑 Important pour l'IA

L'app appelle l'API Anthropic (`api.anthropic.com`). Trois solutions :

**Solution 1 — La plus simple : artifact Claude**
Si tu utilises ce code dans un artifact Claude.ai (`.jsx`), l'API est gérée automatiquement. Mais tu n'auras pas le mode standalone iOS.

**Solution 2 — Proxy backend (pour la prod)**
Ajoute une route serverless sur Vercel qui appelle Anthropic avec ta clé API stockée en variable d'environnement. Sécurisé.

**Solution 3 — Tests rapides**
Mets temporairement ta clé en clair dans `App.jsx` (header `x-api-key`). ⚠️ À ne **jamais** déployer publiquement comme ça.

Si tu veux que je rajoute la route serverless Vercel, dis-le-moi.

---

## 📁 Structure du projet

```
chantier-pwa/
├── public/
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service worker
│   └── icons/                  # Tous les formats d'icônes
│       ├── logo.svg
│       ├── icon-192.png
│       ├── icon-512.png
│       ├── apple-touch-icon-120.png
│       ├── apple-touch-icon-152.png
│       ├── apple-touch-icon-167.png
│       ├── apple-touch-icon-180.png
│       ├── apple-touch-icon.png
│       ├── favicon-16.png
│       ├── favicon-32.png
│       └── icon-1024.png
├── src/
│   ├── main.jsx                # Point d'entrée + SW registration
│   ├── App.jsx                 # Logique de l'app
│   └── styles.css              # Design system complet
├── index.html                  # Balises meta iOS PWA
├── package.json
├── vite.config.js
├── vercel.json                 # Config headers pour PWA
└── .gitignore
```

---

## 🎨 Design system

- **Palette** : bleu nuit `#0a1428` → bleu électrique `#3b82f6` → accent vert `#22c55e`, accents cyan et violet (révision)
- **Typo** : Plus Jakarta Sans (display & body), JetBrains Mono pour le technique
- **Animations** : courbes `cubic-bezier(0.16, 1, 0.3, 1)` (iOS-like), durées 150-400ms
- **Boutons** : feedback tactile (`scale(0.96)` à l'appui), hauteur min 44px (Apple HIG)
- **Ombres** : depth premium multicouche (`shadow-md`, `shadow-blue`)
- **Glass effect** : top bar avec backdrop-filter blur
- **Safe areas iOS** : padding via `env(safe-area-inset-*)`

---

Bon chantier 🏗️
