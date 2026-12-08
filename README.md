# SunTock

**Wake up. Shine on.** — Phase 1 Onboarding Application (Screens A02–A05).

## Overview

SunTock is a mission-based mobile alarm clock built with React Native, Expo, Expo Router, Reanimated, Zustand, and Expo SQLite using JavaScript ES6+ exclusively.

### Implemented Screens (Phase 1)

- **A02 — Welcome** (`app/onboarding/welcome.js`)
- **A03 — How SunTock Works** (`app/onboarding/how-it-works.js`)
- **A04 — Personalization** (`app/onboarding/personalization.js`)
- **A05 — Wake-up Preferences** (`app/onboarding/wake-preferences.js`)

## Project Structure

```text
SunTock/
├── app/
│   ├── _layout.js
│   ├── index.js
│   └── onboarding/
│       ├── welcome.js
│       ├── how-it-works.js
│       ├── personalization.js
│       └── wake-preferences.js
├── src/
│   ├── components/
│   ├── constants/
│   ├── database/
│   ├── hooks/
│   ├── stores/
│   ├── theme/
│   └── utils/
├── __tests__/
└── assets/images/
```

## Setup & Commands

```bash
npm install
npm test
npx expo start
```

### Android

```bash
npx expo run:android
```

### iOS (macOS + Xcode required)

```bash
npx expo run:ios
```

