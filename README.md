# Swype

A gesture-native mobile browser. Swipe to navigate — no tab grids, no URL bars, no back buttons.

## What it is

Swype replaces traditional browser chrome with a two-dimensional swipe vocabulary:

- **Swipe up/down** — move between the search intent and the open page
- **Swipe left/right** on a page — switch between open tabs
- **Swipe right** from the search screen — access saved sessions

Two navigation models are included (toggle with the V1/V2 pill at the top):

| | V1 | V2 |
|---|---|---|
| Layers | 4 vertical (Intent → Processing → Results → Deep Dive) | 2 vertical (Intent ↔ Page) |
| Tabs | Card carousel on Results | Horizontal swipe on Page layer |
| AI flow | Dedicated Processing + Results layers | Inline loading state per tab |

## Prerequisites

- [Node.js](https://nodejs.org) 18+
- [Expo Go](https://expo.dev/go) on your phone (iOS or Android)

## Setup

```bash
git clone https://github.com/akshay-joshi23/swype.git
cd swype
npm install
npx expo start
```

Scan the QR code with your phone's camera (iOS) or the Expo Go app (Android).

## Project structure

```
src/
├── constants/tokens.ts       # All design tokens (colors, radii, motion)
├── data.ts                   # Static content (sample results, sessions)
├── types.ts                  # TypeScript types
├── navigator/
│   ├── GestureNavigator.tsx  # V1 — 4-layer gesture navigator
│   ├── GestureNavigatorV2.tsx# V2 — 2-layer + tabs navigator
│   ├── NavigatorContext.ts   # V1 context + hook
│   └── NavigatorContextV2.ts # V2 context + hook
├── screens/
│   ├── HomeScreen.tsx        # Intent / search layer
│   ├── ProcessingScreen.tsx  # AI synthesis loading state (V1)
│   ├── ResultsScreen.tsx     # Curated results carousel (V1)
│   ├── DeepDiveScreen.tsx    # AI synthesis detail view (V1)
│   ├── SessionsScreen.tsx    # Saved sessions / tabs
│   └── PageScreen.tsx        # Browser page layer with tab switching (V2)
└── components/
    ├── Icon.tsx              # Full SVG icon set (react-native-svg)
    ├── GestureHint.tsx       # Pulsing directional arrows
    ├── Pill.tsx              # Filter pills (AI / Web / Near me)
    ├── ContextRow.tsx        # Home screen context rows
    ├── ProcessingStep.tsx    # Pending / active / done step indicator
    ├── ResultCard.tsx        # Result card in carousel
    ├── SessionCard.tsx       # Session card
    ├── ActionBtn.tsx         # Deep Dive action buttons
    └── VersionToggle.tsx     # V1/V2 switcher (testing only)
```

## Gesture mechanics

| Mechanic | Value |
|---|---|
| Commit threshold | 70px |
| Axis lock | First 6px determines horizontal or vertical |
| Rubber-band | `200 + √(excess) × 8` beyond 200px |
| Release | 380ms `cubic-bezier(0.2, 0.85, 0.25, 1)` |

## Next steps

- [ ] Integrate `react-native-webview` for real page rendering (replace placeholder PageScreen)
- [ ] Wire `HomeScreen` input to URL detection (URL → direct load, NL query → AI synthesis)
- [ ] Real AI synthesis backend for Processing layer
- [ ] Tab persistence (AsyncStorage or SQLite)
- [ ] URL scheme registration for set-as-default-browser flow

## Stack

- Expo 54 / React Native 0.81.5
- Reanimated 4 + react-native-gesture-handler 2.28
- expo-blur, expo-linear-gradient, react-native-svg
- New Architecture enabled
