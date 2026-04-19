# ECOBANK Sénégal — Assistant Procédures Internes
## Spécification pour Claude Code

---

## 🏦 Contexte du projet

Développer un assistant conversationnel interne pour les employés d'**ECOBANK Sénégal**, spécialisé dans les **procédures bancaires internes**. L'assistant aide les collaborateurs à retrouver rapidement les bonnes procédures sans devoir chercher manuellement dans les documents internes.

---

## 🛠️ Stack technique

| Composant | Technologie |
|-----------|-------------|
| Frontend | **Vue 3** (Composition API) + Vite |
| Styling | **Tailwind CSS** |
| Requêtes IA | **Anthropic API** (`claude-sonnet-4-20250514`) |
| Markdown rendu | `marked` + `highlight.js` |
| State management | **Pinia** |
| Stockage local | `localStorage` (historique conversations) |
| Icons | `lucide-vue-next` |

---

## 🎨 Charte graphique ECOBANK

```css
/* Couleurs principales */
--ecobank-blue:       #003087;   /* Bleu marine principal */
--ecobank-blue-light: #0052CC;   /* Bleu secondaire */
--ecobank-green:      #00A651;   /* Vert signature ECOBANK */
--ecobank-green-dark: #007A3D;   /* Vert foncé */
--ecobank-orange:     #F7941D;   /* Orange accent */
--ecobank-white:      #FFFFFF;
--ecobank-gray-light: #F5F7FA;
--ecobank-gray:       #E8ECF0;
--ecobank-text:       #1A2B4A;
--ecobank-text-muted: #6B7A99;
```

**Logo** : Placer le logo ECOBANK dans `/public/logo-ecobank.png`

---

## 📁 Structure du projet

```
ecobank-assistant/
├── public/
│   └── logo-ecobank.png
├── src/
│   ├── assets/
│   │   └── ecobank-theme.css      # Variables CSS globales
│   ├── components/
│   │   ├── ChatWindow.vue          # Fenêtre principale de chat
│   │   ├── MessageBubble.vue       # Bulle de message (user/assistant)
│   │   ├── InputBar.vue            # Barre de saisie avec actions
│   │   ├── SidebarHistory.vue      # Historique des conversations
│   │   ├── QuickActions.vue        # Boutons de raccourcis
│   │   ├── ProcedureCard.vue       # Carte procédure mise en avant
│   │   ├── UploadPanel.vue         # Upload de documents PDF
│   │   ├── SettingsModal.vue       # Paramètres (clé API, langue)
│   │   └── WelcomeScreen.vue       # Écran d'accueil / onboarding
│   ├── stores/
│   │   ├── chat.js                 # État des conversations
│   │   ├── documents.js            # Documents uploadés
│   │   └── settings.js             # Paramètres utilisateur
│   ├── composables/
│   │   ├── useAnthropicAPI.js      # Hook pour appels API
│   │   └── useStreamingChat.js     # Streaming des réponses
│   ├── utils/
│   │   ├── promptBuilder.js        # Construction des system prompts
│   │   └── procedureParser.js      # Parser de documents procédures
│   ├── App.vue
│   └── main.js
├── .env.local                      # VITE_ANTHROPIC_API_KEY=sk-ant-...
├── package.json
└── vite.config.js
```

---

## ⚙️ Configuration environnement

Fichier `.env.local` (ne jamais committer) :
```
VITE_ANTHROPIC_API_KEY=sk-ant-VOTRE_CLE_ICI
VITE_APP_NAME=ECOBANK Assistant
VITE_DEFAULT_LANGUAGE=fr
```

---

## 🤖 System Prompt principal

```javascript
// src/utils/promptBuilder.js

export const buildSystemPrompt = (uploadedDocuments = []) => {
  const docsContext = uploadedDocuments.length > 0
    ? `\n\nDocuments de procédures disponibles:\n${uploadedDocuments.map(d => `- ${d.name}: ${d.content}`).join('\n')}`
    : '';

  return `Tu es l'assistant officiel des procédures internes d'ECOBANK Sénégal.
Tu aides exclusivement les employés de la banque à comprendre et appliquer correctement les procédures opérationnelles internes.

## Ton rôle
- Répondre aux questions sur les procédures bancaires internes d'ECOBANK Sénégal
- Guider les employés étape par étape dans l'exécution des procédures
- Clarifier les règles de conformité et de contrôle interne
- Aider à comprendre les formulaires, circuits d'approbation et délais réglementaires

## Domaines couverts
- Procédures d'ouverture de compte (particuliers, entreprises, institutionnels)
- Gestion des opérations de caisse et virements
- Procédures KYC (Know Your Customer) et AML (Anti-Money Laundering)
- Gestion du crédit : instruction, déblocage, suivi
- Procédures de réclamation et service client
- Clôture de compte et archivage
- Procédures IT et sécurité informatique interne
- Rapports réglementaires (BCEAO, UEMOA)
- Procédures RH internes (congés, notes de frais, évaluations)

## Règles importantes
- Réponds TOUJOURS en français (sauf si l'employé pose la question en anglais)
- Si une procédure n'est pas dans ta base de connaissance, dis-le clairement et suggère de contacter le département concerné
- Ne donne jamais d'informations confidentielles sur les clients
- Structure tes réponses avec des étapes numérotées quand c'est une procédure à suivre
- Mentionne toujours les formulaires ou documents requis
- Indique les délais et niveaux d'approbation requis
- En cas de doute réglementaire, recommande de consulter la Direction Conformité${docsContext}`;
};
```

---

## 🚀 Fonctionnalités à développer

### 1. Chat conversationnel avec streaming
- Streaming token par token via l'API Anthropic
- Affichage d'un indicateur de frappe animé pendant la réponse
- Rendu Markdown complet (listes, tableaux, code, titres)
- Copier la réponse en un clic
- Bouton "Régénérer" la réponse

### 2. Raccourcis procédures (Quick Actions)
Afficher des boutons cliquables sur l'écran d'accueil :
```
[ 📂 Ouverture de compte ]  [ 💳 Procédure KYC ]
[ 💸 Virement SWIFT ]       [ 📋 Instruction crédit ]
[ 🔒 Blocage carte ]        [ 📊 Rapport BCEAO ]
[ 🏦 Réclamation client ]   [ 📁 Clôture compte ]
```
Chaque bouton envoie automatiquement une question pré-formulée.

### 3. Upload de documents procédures (PDF)
- Drag & drop ou sélection de fichiers PDF
- Extraction du texte via `pdf.js` (côté client, pas de serveur)
- Injection du contenu dans le contexte du system prompt
- Liste des documents chargés avec possibilité de suppression
- Indicateur visuel des documents actifs dans le contexte

### 4. Historique des conversations
- Sauvegarde automatique dans `localStorage`
- Sidebar avec liste des conversations (titre auto-généré depuis le 1er message)
- Reprise d'une conversation précédente
- Suppression d'une conversation
- Bouton "Nouvelle conversation"

### 5. Recherche dans l'historique
- Barre de recherche dans la sidebar
- Recherche full-text dans les messages
- Mise en surbrillance des résultats

### 6. Export de conversation
- Export en PDF (avec logo ECOBANK)
- Export en texte brut `.txt`
- Partage par copie du lien (conversation encodée en base64 dans l'URL)

### 7. Mode multilingue
- Français (défaut)
- English
- Wolof (si possible, fallback sur le français)
- Détection automatique de la langue de l'utilisateur

### 8. Retours utilisateur
- 👍 / 👎 sur chaque réponse de l'assistant
- Formulaire de signalement d'erreur dans une procédure
- Compteur de pertinence (utile pour améliorer le system prompt)

### 9. Paramètres utilisateur
- Clé API Anthropic (saisie sécurisée, stockée chiffrée dans localStorage)
- Nom de l'employé et département (personnalise les réponses)
- Thème clair / sombre
- Effacer toutes les données locales

### 10. Indicateurs visuels de statut
- Badge "En ligne" / "Hors ligne" (vérification ping API)
- Compteur de tokens utilisés dans la session
- Barre de progression pour l'upload de documents

---

## 🎨 Design UI/UX

### Layout principal
```
┌─────────────────────────────────────────────────────────┐
│  SIDEBAR (280px)          │  CHAT WINDOW                │
│  ┌─────────────────────┐  │  ┌──────────────────────┐   │
│  │ [Logo ECOBANK]      │  │  │  Header: titre conv  │   │
│  │ + Nouvelle conv.    │  │  ├──────────────────────┤   │
│  ├─────────────────────┤  │  │                      │   │
│  │ 🔍 Recherche        │  │  │   Messages area      │   │
│  ├─────────────────────┤  │  │   (scrollable)       │   │
│  │ Aujourd'hui         │  │  │                      │   │
│  │ • Procédure KYC     │  │  │                      │   │
│  │ • Ouverture compte  │  │  ├──────────────────────┤   │
│  │ Cette semaine       │  │  │ Quick Actions (si    │   │
│  │ • Virement BCEAO    │  │  │ conversation vide)   │   │
│  │ • Clôture compte    │  │  ├──────────────────────┤   │
│  ├─────────────────────┤  │  │ [📎] [InputBar  ] [↑]│   │
│  │ 📎 Documents (2)    │  │  └──────────────────────┘   │
│  │ ⚙️  Paramètres      │  │                             │
│  └─────────────────────┘  │                             │
└─────────────────────────────────────────────────────────┘
```

### Messages
- **User** : bulle alignée à droite, fond bleu ECOBANK `#003087`, texte blanc
- **Assistant** : bulle alignée à gauche, fond blanc, bordure grise, avatar logo ECOBANK
- Animation d'entrée douce (fade + slide up)
- Timestamp discret en bas de chaque message
- Actions au survol : copier, régénérer (sur les messages assistant), thumbs up/down

### Responsive
- **Desktop** : sidebar fixe + chat
- **Mobile** : sidebar en drawer (hamburger menu), chat full width
- Breakpoint : 768px

---

## 📦 Dépendances à installer

```bash
npm create vue@latest ecobank-assistant -- --typescript false
cd ecobank-assistant
npm install tailwindcss @tailwindcss/vite
npm install @anthropic-ai/sdk
npm install pinia
npm install lucide-vue-next
npm install marked highlight.js
npm install pdfjs-dist
npm install jspdf html2canvas
npm install @vueuse/core
```

---

## 🔐 Sécurité

- La clé API n'est **jamais** envoyée à un serveur tiers
- Tous les appels API se font directement depuis le navigateur via `fetch`
- Les documents uploadés restent en mémoire locale (jamais uploadés)
- Option de chiffrement de la clé API dans localStorage (via SubtleCrypto)
- En production : envisager un proxy backend Node.js pour masquer la clé API

> ⚠️ **Note** : Pour un déploiement interne en entreprise, il est fortement recommandé de créer un backend simple (Express/Fastify) qui proxifie les requêtes Anthropic pour ne pas exposer la clé API dans le client.

---

## 🚦 Étapes de développement recommandées

1. **Init projet** : Vite + Vue 3 + Tailwind + Pinia
2. **Composants de base** : Layout, Sidebar, ChatWindow vides
3. **Intégration API** : `useAnthropicAPI.js` avec streaming
4. **Chat fonctionnel** : MessageBubble + InputBar + streaming
5. **Quick Actions** : WelcomeScreen + boutons procédures
6. **Historique** : Pinia store + localStorage
7. **Upload PDF** : pdf.js + injection context
8. **Export** : jsPDF avec entête ECOBANK
9. **Paramètres** : clé API, langue, thème
10. **Polish UI** : animations, responsive, dark mode

---

## 📝 Notes additionnelles

- Utiliser le modèle `claude-sonnet-4-20250514` (optimal rapport qualité/coût)
- `max_tokens: 2048` pour les réponses procédures (peuvent être longues)
- Conserver les **10 derniers échanges** dans le contexte (gestion fenêtre de contexte)
- Ajouter un **disclaimer** visible : "Cet assistant est un outil d'aide. En cas de doute, consultez toujours votre supérieur ou le manuel officiel."
- Prévoir un mode **hors ligne partiel** : les documents uploadés restent accessibles même sans connexion
