SunTock
=======

Wake up. Shine on.

SunTock is a mission-based morning alarm app built with React Native and Expo in plain JavaScript (ES6+). Instead of hitting snooze out of habit, mornings start with a warm sunlit theme, a quick 45-second wake-up activity, and real on-device alarm checks. Everything stays private and local on your phone using SQLite and Zustand—no accounts, no cloud backend, and no subscriptions.


What You Can Do Today
---------------------

1. First Launch and Morning Setup (A01 to A05)

- Animated Splash (app/index.js): Opens with a rising sun clock and changes the button greeting based on your local time of day (Enter morning, Enter afternoon, Enter evening, or Enter night). Returning users who already finished setup jump straight to their alarms.
- Welcome and How It Works (app/onboarding/welcome.js, app/onboarding/how-it-works.js): Introduces the three-step morning routine—schedule your alarm, finish a mission, and build a streak.
- Personalization (app/onboarding/personalization.js): Lets you pick the morning goals you care about, or skip straight ahead without saving any clutter.
- Wake-up Preferences (app/onboarding/wake-preferences.js): Lets you adjust your default wake time on a sunrise card (either via steppers or the wheel modal), pick repeat days (S M T W T F S), and choose a starter mission (Brain Spark, Pattern Recall, Steady Start, or Gentle Stretch).

2. Alarm Readiness and Live Test (A06 to A07)

- Alarm Permissions (app/onboarding/alarm-permissions.js): Checks real notification permissions on your phone and gives quick shortcuts to Android Exact Alarm, Full-Screen Intent, and Do Not Disturb settings. If notifications stay blocked, SunTock clearly enters reminder-only fallback mode.
- Test Your Alarm (app/onboarding/test-alarm.js): Runs a live 3-second countdown and plays the sunrise chime with a local notification without touching your streak history. Interactive chips let you preview Countdown, Ringing, Success, Failed, Denied, and Canceled states anytime.

3. Alarms Dashboard and Editor (B02, B04)

- Alarms Tab and Empty State (app/(tabs)/alarms.js): Shows a cheerful sun-behind-cloud illustration when no alarms exist yet, with Create alarm and Try a mission demo actions plus a top-right shortcuts button to revisit onboarding or permission checks. Once alarms exist, the tab displays your scheduled alarm cards.
- Create and Edit Alarm (app/alarms/edit.js): Toggle alarms on or off (Armed · Native AlarmKit), tap the sunrise time card to pick a new time with a live next-occurrence preview, change the Label, Repeat days, Mission, Sound (with live chime preview), and Snooze, or delete the alarm cleanly.
- Missions and Progress Tabs (app/(tabs)/missions.js, app/(tabs)/progress.js): Preview tabs where you can test mission cards and view scheduled alarm and readiness summaries while upcoming screens are built.


Running It Locally
------------------

Make sure you have Node.js (v20 or v22 recommended), npm, and an Android emulator with Expo Go installed (or Xcode on macOS for iOS).

Install dependencies:

```bash
npm install
```

Open on Android Emulator with Expo Go:

Since expo-dev-client is installed in the project, include --go so Expo opens Expo Go rather than looking for a custom dev client. Adding --localhost keeps traffic on local USB/ADB (127.0.0.1) so reloads stay fast.

Run this once after switching branches or adding new routes to clear Metro's route cache:

```bash
npx expo start --go --localhost -c --android
```

For normal everyday launches with a warm cache:

```bash
npx expo start --go --localhost --android
```

To clear saved Expo Go SQLite preferences and test again from the A01 splash and A02 welcome screen:

```bash
adb shell pm clear host.exp.exponent && npx expo start --go --localhost -c --android
```

Preview on Web:

```bash
npx expo start --web -c
```

Native Android and iOS Builds:

Run `npx expo run:android` for a native Android build, or `npx expo run:ios` on macOS with Xcode.


Tests and Checks
----------------

Unit tests, Zustand store tests, SQLite migration tests, and React Native Testing Library screen tests mock native device modules cleanly and run with Jest:

```bash
npm test
```

You can also run `npm run test:watch` while coding, or verify Metro bundle exports for both mobile platforms:

```bash
npx expo export --platform android --no-bytecode
npx expo export --platform ios --no-bytecode
```


Built With
----------

- Expo SDK 58, React 19.3, React Native 0.88.1, and Expo Router
- Local persistence via expo-sqlite migrations (v1 onboarding_preferences, v2 alarm_readiness, v3 alarms)
- State management with Zustand stores under src/stores/
- Animations, icons, gradients, audio, and device checks using react-native-reanimated, react-native-svg, expo-linear-gradient, Inter fonts, expo-notifications, expo-audio, expo-intent-launcher, and expo-haptics


Project Layout
--------------

```text
SunTock/
├── app/
│   ├── _layout.js                   Fonts, SQLite startup hydration, and stack routes
│   ├── index.js                     A01 Animated Splash with time-of-day greeting
│   ├── (tabs)/
│   │   ├── _layout.js               Bottom tab navigation (Alarms, Missions, Progress)
│   │   ├── alarms.js                B02 Empty Alarms state and saved alarm cards
│   │   ├── missions.js              Mission demo preview tab
│   │   └── progress.js              Morning streak and readiness preview
│   ├── alarms/
│   │   └── edit.js                  B04 Create and Edit Alarm sheet
│   └── onboarding/
│       ├── welcome.js               A02 Welcome
│       ├── how-it-works.js          A03 How SunTock Works
│       ├── personalization.js       A04 Personalization goals
│       ├── wake-preferences.js      A05 Wake-up Preferences
│       ├── alarm-permissions.js     A06 Alarm Permissions
│       └── test-alarm.js            A07 Live Test Alarm and state preview
├── src/
│   ├── components/                  Buttons, modals, time/day/mission pickers, SVG art
│   ├── constants/                   Copy, mission definitions, sounds, snooze, test states
│   ├── database/                    SQLite connection, v1 to v3 migrations, CRUD queries
│   ├── hooks/                       Haptics and reduced-motion hooks
│   ├── services/                    Permission checks, notification channels, chime audio
│   ├── stores/                      Zustand stores
│   ├── theme/                       Light palette, Inter typography, shadows
│   └── utils/                       Time formatting, next-occurrence calculation, validation
├── __tests__/                       Unit, store, database, and screen tests (9 suites, 37 tests)
└── assets/
    ├── images/                      App icons and splash artwork
    └── sounds/                      sunrise-chime.wav
```
