# GreenPulse 🌍🌱 — AI-Powered Eco-Action Platform for Children

> A full-stack mobile platform where children photograph real-world eco-actions (recycling, planting, composting, …), have them **verified by AI vision** (Gemini 2.5 Flash), earn energy points, grow a shared virtual garden, **clean a polluted 3D world**, and eventually **build an eco-city** — all under strict COPPA-compliant parental oversight.

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [AI Multi-Agent Pipeline](#ai-multi-agent-pipeline)
- [3D World & City Builder](#3d-world--city-builder)
- [Game Mechanics](#game-mechanics)
- [COPPA Compliance & Security](#coppa-compliance--security)
- [Anti-Cheat System](#anti-cheat-system)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [License](#license)

---

## Overview

GreenPulse gamifies real-world environmental actions for children. The platform consists of:

| Component      | Description                                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Mobile App** | React Native (Expo SDK 54) app with camera, 3D world, garden dashboard, leaderboard, and parent controls                          |
| **Backend**    | Firebase Cloud Functions (v2) hosting a multi-agent AI pipeline for photo verification, reward distribution, and garden lifecycle |
| **AI Engine**  | Gemini 2.5 Flash (Vision) with dual-layer verification: content matching + authenticity detection                                 |
| **3D World**   | Three.js floating island rendered in a WebView — children clean pollution and build an eco-city                                   |

---

## Key Features

- 📸 **AI Photo Verification** — Snap a photo of your eco-action; Gemini Vision verifies it in real-time with confidence scoring and authenticity checks
- 🌎 **3D Interactive World** — A low-poly floating island that transforms from a polluted wasteland to a pristine eco-city as you take real eco-actions
- 🏗️ **City Builder** — Once the world reaches 100% cleanliness, unlock building mode to place eco-homes, parks, solar farms, and windmills using earned energy points
- 🌿 **Virtual Garden** — Health, water, and nutrient bars that grow with every verified action and decay daily without activity
- 🔥 **Streak System** — Maintain daily action streaks for 1.5× point multipliers
- 🏆 **Live Leaderboard** — Real-time global rankings by energy points
- 👨‍👩‍👧 **COPPA-Compliant Parental Controls** — TOTP-based parent verification (Google Authenticator / Authy), full data deletion, photo auto-purge
- 🛡️ **Anti-Cheat** — SHA-256 duplicate photo detection + AI authenticity scoring to reject screenshots, stock photos, and re-uploads
- 🤖 **Zara AI Assistant** — Friendly character that guides children through eco-actions with typewriter text animations
- 🔔 **Push Notifications** — FCM alerts when garden water is low or health is critical

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    React Native Mobile App                      │
│   (Expo SDK 54 · Camera · 3D World · Garden · Zara · Tabs)     │
└─────────────┬───────────────────┬───────────────────────────────┘
              │ Cloud Functions   │ Firestore Real-Time Listeners
              │ (Callable v2)    │
              ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│               Firebase Cloud Functions v2 (Node 20)             │
│                                                                 │
│  ┌────────────┐  ┌───────────┐  ┌──────────────────────────┐   │
│  │ Coordinator│──│ CV Agent  │  │     Reward Agent         │   │
│  │  (Brain)   │  │ (Gemini   │  │  (Points + Streaks)      │   │
│  │            │  │  Vision)  │  │                          │   │
│  └─────┬──────┘  └───────────┘  └──────────────────────────┘   │
│        │                                                        │
│  ┌─────┴──────┐  ┌────────────┐  ┌─────────────────────────┐   │
│  │  Waterer   │  │Image Hash  │  │   Decay Agent (Cron)    │   │
│  │  Agent     │  │  (SHA-256) │  │ (24h health/water/      │   │
│  │            │  │            │  │  nutrient + cleanliness  │   │
│  └────────────┘  └────────────┘  │  decay)                 │   │
│                                  └─────────────────────────┘   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ City Builder Functions: placeBuilding, removeBuilding      │ │
│  │ Parent TOTP: setupParentTotp, verifyParentTotp             │ │
│  │ COPPA: deleteAllData (full erasure)                        │ │
│  └────────────────────────────────────────────────────────────┘ │
└──────────────┬──────────────────┬───────────────────────────────┘
               │                  │
               ▼                  ▼
┌──────────────────────┐  ┌────────────────────┐
│   Cloud Firestore    │  │  Firebase Storage   │
│  (gardens, children, │  │  (action-photos/    │
│   actions, reward_   │  │   auto-deleted      │
│   log, usernames,    │  │   after CV)         │
│   parent_secrets)    │  │                     │
└──────────────────────┘  └────────────────────┘
```

---

## Tech Stack

### Frontend (Mobile App)

| Layer        | Technology                                 | Version  |
| ------------ | ------------------------------------------ | -------- |
| Framework    | React Native                               | 0.81.5   |
| Platform     | Expo                                       | SDK 54   |
| Navigation   | React Navigation (Stack + Bottom Tabs)     | 7.x      |
| Auth         | Firebase Auth (Email/Password + Anonymous) | 12.13    |
| Database     | Cloud Firestore (real-time listeners)      | 12.13    |
| Storage      | Firebase Storage (photo upload)            | 12.13    |
| Camera       | expo-camera + expo-image-picker            | 17.x     |
| 3D Rendering | Three.js (via WebView)                     | 0.166.1  |
| Animations   | React Native Animated API                  | built-in |
| Gestures     | react-native-gesture-handler               | 2.28     |
| State        | React Context (OnboardingProvider)         | —        |

### Backend (Cloud Functions)

| Layer         | Technology                                                   | Version |
| ------------- | ------------------------------------------------------------ | ------- |
| Runtime       | Node.js                                                      | 20      |
| Functions     | Firebase Cloud Functions v2                                  | 7.2.5   |
| Admin SDK     | firebase-admin                                               | 13.9    |
| AI/CV         | Google Gemini 2.5 Flash (Vision) via `@google/generative-ai` | 0.24.1  |
| TOTP Auth     | otplib (Google Authenticator / Authy)                        | —       |
| Language      | TypeScript (ES2020, CommonJS)                                | 6.x     |
| Database      | Cloud Firestore                                              | —       |
| Storage       | Firebase Storage                                             | —       |
| Notifications | Firebase Cloud Messaging (FCM)                               | —       |

---

## Repository Structure

```
GreenPulse/
├── README.md                              ← This file (monorepo overview)
│
├── Green-Pulse-Front-End-Code/            ← React Native mobile app
│   ├── App.tsx                            ← Root: auth listener, splash, NavigationContainer
│   ├── index.js                           ← Entry point with ErrorBoundary wrapper
│   ├── app.json                           ← Expo config (SDK 54, portrait, plugins)
│   ├── package.json                       ← Dependencies and scripts
│   ├── README.md                          ← Frontend-specific documentation
│   └── src/
│       ├── firebase.ts                    ← Firebase init, Auth, Firestore, emulator config
│       ├── navigation/
│       │   └── AppNavigator.tsx           ← Stack + Bottom Tabs (World, Garden, Actions, Leaderboard, Profile)
│       ├── screens/
│       │   ├── onboarding/               ← Welcome, Login, StudentInfo, Nickname, VpcGate, ZaraIntro
│       │   ├── consent/                   ← DataReview, ParentAuth (TOTP QR), OTP, ConsentSuccess
│       │   ├── main/                      ← WorldScreen (3D), GardenScreen, CameraScreen, Processing,
│       │   │                                 ActionSuccess/Retry, Leaderboard, Profile, Alerts, LevelUp
│       │   ├── parent/                    ← ParentDashboardScreen (activity, consent, data deletion)
│       │   └── errors/                    ← Offline, Permission, Analysis error screens
│       ├── services/
│       │   ├── actionService.ts           ← Photo upload → submitAction callable → fallback
│       │   ├── gardenService.ts           ← Real-time listeners, TOTP, leaderboard, city builder
│       │   ├── authService.js             ← Anonymous sign-in + child profile creation
│       │   └── notificationService.js     ← FCM push registration stub
│       ├── components/                    ← 23 reusable UI components
│       ├── onboarding/                    ← OnboardingProvider (guided tour system)
│       ├── world/
│       │   └── worldHtml.ts              ← Self-contained Three.js 3D island scene (WebView)
│       ├── theme/                         ← colors.ts, spacing.ts, typography.ts
│       └── utils/                         ← Cross-platform shadow helper
│
└── Green-Pulse-Backend-Code/              ← Firebase Cloud Functions
    ├── README.md                          ← Backend-specific documentation
    ├── firebase.json                      ← Firebase services config (emulators, rules, functions)
    ├── .firebaserc                        ← Project aliases
    ├── firestore.rules                    ← Firestore security rules
    ├── storage.rules                      ← Storage security rules (5MB, images only)
    └── functions/
        ├── src/
        │   ├── index.ts                   ← 8 Cloud Function exports
        │   ├── agents/
        │   │   ├── coordinator.ts         ← Main orchestrator: Hash → Dedup → CV → Garden → Reward → Waterer → Cleanup
        │   │   ├── cvAgent.ts             ← Gemini Vision verification with authenticity scoring
        │   │   ├── rewardAgent.ts         ← Energy points + streak calculation (transactional)
        │   │   ├── watererAgent.ts        ← Water monitoring + FCM "thirsty" notifications
        │   │   ├── decayAgent.ts          ← 24h cron: health/water/nutrient/cleanliness decay
        │   │   └── imageHash.ts           ← SHA-256 duplicate photo fingerprinting
        │   ├── config/
        │   │   └── constants.ts           ← Action points, thresholds, decay rates, building costs
        │   ├── tools/
        │   │   └── schemas.ts             ← Genkit Zod schemas
        │   └── types/
        │       └── index.ts               ← TypeScript interfaces (GardenState, ChildState, Building, etc.)
        ├── .env.example                   ← Environment variable template
        ├── package.json                   ← Dependencies and scripts
        └── tsconfig.json                  ← TypeScript compiler config
```

---

## AI Multi-Agent Pipeline

When a child submits a photo, the **Coordinator** orchestrates a 7-step pipeline:

```
Photo Submitted
     │
     ▼
┌─ Step 0: Transactional Lock ──────────────────────────────┐
│  pending → verifying (atomic, prevents double-processing) │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 1: Download & Fingerprint ──────────────────────────┐
│  Download photo once from Storage                          │
│  Compute SHA-256 hash of raw bytes                        │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 1a: Duplicate Check ────────────────────────────────┐
│  Compare hash against all prior actions in same garden    │
│  Reject if exact match found (no CV quota spent)          │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 2: CV Agent (Gemini Vision) ────────────────────────┐
│  Send base64 image + action-specific prompt to Gemini     │
│  Model fallback chain: 2.5 Flash → 2.5 Flash Lite        │
│  Returns: verified, confidence, authenticity, label       │
│  Applies confidence threshold (80-90%) per action type    │
│  Applies authenticity threshold (60%) to block fakes      │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 3: Garden Update (if verified) ─────────────────────┐
│  Apply health/water/nutrient/cleanliness deltas           │
│  Recalculate garden_stage and world_stage                 │
│  Unlock 'building' phase at cleanliness = 100             │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 4: Reward Agent ────────────────────────────────────┐
│  Transactional: increment energy_points, update streak    │
│  1.5× multiplier when streak ≥ 3 days                    │
│  Write to reward_log for parent dashboard visibility      │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 5: Waterer Check ──────────────────────────────────┐
│  If water_level < 20: send FCM "thirsty" push to garden  │
└───────────────────────────────────────────────────────────┘
     │
     ▼
┌─ Step 6: Photo Cleanup (COPPA) ──────────────────────────┐
│  Delete photo from Firebase Storage immediately           │
└───────────────────────────────────────────────────────────┘
```

### CV Agent — Dual-Layer Verification

The CV Agent performs **two independent assessments** on every photo:

1. **Content Verification (A)** — Does the photo show the claimed eco-action? Each of the 6 action types has a dedicated visual prompt with specific object requirements.

2. **Authenticity Verification (B)** — Is this a genuine phone photo or a downloaded/screenshot/stock image? The agent checks for:
   - Studio lighting or stock-photo composition
   - Watermarks (Getty, Shutterstock, etc.)
   - Screenshot artifacts (status bars, browser UI)
   - Photos of screens (moiré patterns, bezels)
   - AI-generated or illustrated images

---

## 3D World & City Builder

### Cleanup Phase

The 3D world is a **low-poly floating island** (rendered via Three.js in a WebView) that starts as a polluted wasteland covered in garbage and smog:

| World Stage | Cleanliness Range | Visual                                |
| ----------- | ----------------- | ------------------------------------- |
| Wasteland   | 0–19%             | Garbage everywhere, brown sky, smoggy |
| Polluted    | 20–44%            | Still heavily littered                |
| Recovering  | 45–69%            | Greenery returning, clearing up       |
| Clean       | 70–99%            | Nearly pristine                       |
| Eco City    | 100%              | Fully clean — city building unlocked! |

Every verified eco-action increases cleanliness. Cleanliness decays by 4 points/day if no actions are taken.

### Building Phase

Once cleanliness reaches 100%, the **city builder** unlocks:

| Building   | Cost (Energy Points) | Visual                             |
| ---------- | -------------------- | ---------------------------------- |
| Eco Home   | 30                   | House with roof, door, windows     |
| Park       | 20                   | Green lawn with tree and bench     |
| Solar Farm | 50                   | Solar panels on a pad              |
| Windmill   | 60                   | Turbine tower with spinning blades |

- Buildings are placed on a 7×7 tile grid via tap interaction
- Bulldoze mode removes buildings with a 50% energy point refund
- All placement/removal is authoritative via Cloud Functions with client-side transaction fallback

---

## Game Mechanics

### Supported Eco-Actions

| Action         | Points | Health | Water | Nutrient | Cleanliness | CV Threshold |
| -------------- | ------ | ------ | ----- | -------- | ----------- | ------------ |
| Recycle Bottle | 10     | +3     | +3    | +5       | +8          | 80%          |
| Plant a Seed   | 20     | +10    | +3    | +4       | +7          | 80%          |
| Water a Plant  | 6      | +3     | +8    | +3       | +4          | 80%          |
| Pick Up Litter | 15     | +8     | +3    | +3       | +12         | 80%          |
| Compost Waste  | 18     | +3     | +3    | +10      | +9          | 85%          |
| Turn Off Light | 5      | +3     | +3    | +3       | +5          | 90%          |

### Garden Stages

| Stage    | Health Range |
| -------- | ------------ |
| Barren   | 0–19         |
| Seedling | 20–39        |
| Sapling  | 40–59        |
| Tree     | 60–79        |
| Forest   | 80–100       |

### Key Constants

| Constant               | Value        | Purpose                                    |
| ---------------------- | ------------ | ------------------------------------------ |
| Streak Threshold       | 3 days       | Activates 1.5× point multiplier            |
| Streak Window          | 24 hours     | Must act within 24h to maintain streak     |
| Decay Per Member       | 1 health/day | Garden degrades without activity           |
| Water Consume          | 2/member/day | Water drains daily                         |
| Nutrient Consume       | 1/member/day | Nutrients drain daily                      |
| Waterer Threshold      | 20           | Triggers "thirsty" notification below this |
| Waterer Multiplier     | 1.5×         | Bonus for water actions during drought     |
| Health Alert           | 30           | FCM push if health drops below this        |
| Cleanliness Decay      | 4/day        | Pollution creeps back daily                |
| Authenticity Threshold | 0.6          | Reject photos scoring below this           |
| CV Timeout             | 9s/model     | Per-model timeout; 2 models ≤ 18s total    |

---

## COPPA Compliance & Security

GreenPulse is designed with **Children's Online Privacy Protection Act** compliance:

| Measure                  | Implementation                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| **No PII Collection**    | Children use eco-nicknames; no real names in public features                                |
| **Photo Auto-Purge**     | Action photos deleted from Storage immediately after AI verification                        |
| **Full Data Deletion**   | `deleteAllData` callable removes all Firestore docs, Storage files, and Auth account        |
| **Parent Verification**  | TOTP-based (Google Authenticator / Authy) — parent scans QR code, enters 6-digit code       |
| **TOTP Secret Security** | Stored in `parent_secrets/{uid}` collection — Firestore rules block ALL client reads/writes |
| **Parent Approval Gate** | Actions cannot be submitted until `parent_approved === true` (TOTP-verified)                |
| **Firestore Rules**      | Users can only read/write their own data; deletes restricted to Admin SDK                   |
| **Storage Rules**        | Uploads: authenticated, UID-matched path, < 5MB, image MIME only                            |

### Parent Onboarding Flow

```
VPC Gate → Data Review → Parent Auth (QR code scan) → OTP Verification → Consent Success
```

The parent enrolls a TOTP secret via the `setupParentTotp` Cloud Function, scans a QR code into Google Authenticator or Authy, and enters the 6-digit rolling code to verify via `verifyParentTotp`. The TOTP secret is stored **server-side only** and is never readable by client code.

---

## Anti-Cheat System

| Layer                     | Mechanism             | Detail                                                                                                                                                                                                           |
| ------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Duplicate Detection**   | SHA-256 byte hash     | Every photo is hashed before CV. If the exact same file was submitted before (by anyone in the garden), the action is rejected instantly — no Gemini quota spent. Hash persists even after the photo is deleted. |
| **Authenticity Scoring**  | Gemini Vision (B)     | AI scores 0.0–1.0 on whether the photo is a genuine live phone capture vs. downloaded/screenshot/stock. Score < 0.6 = auto-reject.                                                                               |
| **Confidence Thresholds** | Per-action            | Each action type has a minimum confidence (80–90%). Low-confidence matches are rejected.                                                                                                                         |
| **Model Fallback**        | Chain of 2 models     | If primary model (Gemini 2.5 Flash) is rate-limited or errors, falls through to Gemini 2.5 Flash Lite. Each has separate quota.                                                                                  |
| **Transactional Lock**    | Firestore transaction | `pending → verifying` is atomic; prevents double-processing from the callable + trigger race condition.                                                                                                          |

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 20
- **Firebase CLI**: `npm install -g firebase-tools`
- **Expo CLI**: `npm install -g expo-cli` (or use `npx expo`)
- **Expo Go** app on your mobile device
- A **Firebase project** on the Blaze plan
- **Gemini API key** from [Google AI Studio](https://aistudio.google.com)

### Backend Setup

```bash
cd Green-Pulse-Backend-Code/functions
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add: GEMINI_API_KEY=your_key_here

# Build TypeScript
npm run build

# Run locally with emulators
firebase emulators:start

# Deploy to Firebase
firebase deploy --only functions
firebase deploy --only firestore:rules,storage
```

### Frontend Setup

```bash
cd Green-Pulse-Front-End-Code
npm install

# Start Expo dev server (tunnel mode for physical devices)
npm run start:tunnel

# Or LAN mode (same Wi-Fi network)
npm run start:lan

# Run on specific platform
npm run android
npm run ios
npm run web
```

### Emulator Ports

| Service     | Port |
| ----------- | ---- |
| Auth        | 9099 |
| Firestore   | 8080 |
| Functions   | 5002 |
| Storage     | 9199 |
| Emulator UI | 4001 |

> **Note:** Emulators only connect on `Platform.OS === 'web'` to avoid crashing physical devices (where `localhost` resolves to the phone itself).

---

## Environment Variables

| Variable         | Location       | Description                               | Required |
| ---------------- | -------------- | ----------------------------------------- | -------- |
| `GEMINI_API_KEY` | Backend `.env` | Google Gemini API key for Vision CV agent | ✅       |

Frontend Firebase config is hardcoded in `src/firebase.ts` for the dev project (`greenpulse-dev-63b4b`).

---

## Cloud Functions (8 Exports)

| Function              | Type                     | Region          | Description                                                                                                               |
| --------------------- | ------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `submitAction`        | `onCall` (v2)            | us-central1     | Receives action submission. Validates auth, checks COPPA approval, creates action doc, triggers Coordinator. 60s timeout. |
| `onActionCreated`     | `onDocumentCreated` (v2) | asia-southeast1 | Firestore trigger backup. Calls Coordinator if action is still `pending`. Transactional lock prevents double-processing.  |
| `decayAgentScheduled` | `onSchedule` (v2)        | us-central1     | Runs every 24h (Asia/Karachi). Decays health, water, nutrients, cleanliness. Sends FCM alerts for critical gardens.       |
| `deleteAllData`       | `onCall` (v2)            | us-central1     | COPPA right-to-erasure. Deletes: child doc, actions, reward logs, Storage photos, Auth account. 120s timeout.             |
| `placeBuilding`       | `onCall` (v2)            | us-central1     | Authoritative city-builder placement. Validates phase, deducts energy points, checks grid collision.                      |
| `removeBuilding`      | `onCall` (v2)            | us-central1     | Bulldoze a building. Refunds 50% of the cost.                                                                             |
| `setupParentTotp`     | `onCall` (v2)            | us-central1     | Generate (or retrieve existing) TOTP secret + otpauth URL for parent QR enrollment.                                       |
| `verifyParentTotp`    | `onCall` (v2)            | us-central1     | Verify a 6-digit authenticator code. `purpose: 'consent'` also approves the child.                                        |

---

## Deployment

```bash
# Deploy everything
cd Green-Pulse-Backend-Code
firebase deploy

# Deploy only functions
firebase deploy --only functions

# Deploy only rules
firebase deploy --only firestore:rules,storage

# Build frontend for production (optional)
cd Green-Pulse-Front-End-Code
npx expo export --platform web
```

---

## License

This project is part of an academic submission. All rights reserved.

---

**Built with 💚 by [Mahad Baloch](mailto:2312241.mahadbaloch@gmail.com)**
