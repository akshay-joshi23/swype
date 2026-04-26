# Swype — Claude Code Instructions

## What this is
Swype is a gesture-native mobile browser for iOS and Android built in React Native + Expo. The core idea: swiping replaces all traditional browser chrome (URL bar, tab grid, back button). The gesture IS the navigation. This is not an AI product — it is a browser that happens to have an AI search feature layered on top.

## Running the project
```bash
npm install
npx expo start
# Scan QR with Expo Go on your phone, or press i for iOS simulator
```

## Current state — what's real vs placeholder

### Real and working
- Full 2D gesture navigation shell (rubber-band, axis-lock, threshold commit, spring release)
- Two navigation models in one app, toggled by the V1/V2 pill at the top of the screen
- All 5 screens with correct design tokens, typography, spacing, and motion
- Sessions screen, filter tabs, processing animation, result card carousel
- All SVG icons, all shared components

### Placeholder (needs real implementation)
- `src/screens/PageScreen.tsx` — V2's browser page shows gradient + dummy text per tab. Must be replaced with `react-native-webview`.
- `src/screens/DeepDiveScreen.tsx` — V1's page view shows hardcoded static content. Must be replaced with `react-native-webview`.
- The AI processing flow (Processing screen) is a timer animation only — no real network calls.
- URL detection on Home doesn't exist yet — all input treated as NL query.

### The immediate next task
Integrate `react-native-webview` into V2's PageScreen. See the WebView Integration section below.

---

## Navigation models

There are two versions. The owner hasn't committed to one yet — do not delete either.

### V1 — 4-layer vertical spine
```
Intent (Home)
  ↓ swipe up (submit query)
Processing (AI loading animation, auto-advances after ~2.8s)
  ↓ auto-advance
Results (horizontal card carousel, 3 AI picks)
  ↓ swipe up
Deep Dive (single result detail view + action bar)
```
Sessions accessible via swipe-right from Intent only.

### V2 — 2-layer + horizontal tabs
```
Intent (Home)
  ↓ swipe up (submit query or URL)
Page (full-screen browser, horizontal swipe = switch tabs)
```
Sessions accessible via swipe-right from Intent. Tab switching is horizontal swipe on the Page layer — completely separate from the Sessions horizontal gesture (which only works from Intent).

---

## Architecture — read before changing anything

### Gesture system
- **Each screen owns its own `Gesture.Pan()`** via react-native-gesture-handler. There is NO root-level gesture handler in the navigator — screens write directly to shared values from context.
- `dragX` and `dragY` are shared values (Reanimated) that screens write to and the navigator reads for live rubber-band feedback.
- `axisLock` shared value: first 6px of movement locks axis to `'x'` or `'y'`; the other axis is then ignored until release.
- Commit threshold: 70px. Release animation: 380ms `Easing.bezier(0.2, 0.85, 0.25, 1)`.
- Rubber-band formula: `sign * (abs < 200 ? abs : 200 + √(abs - 200) * 8)`. Implemented as a worklet in each navigator file.

### Layout — the 2D track
Sessions lives at `left: -screenWidth` in the horizontal track. When sessions opens, `sessionSV → 1` causes `translateX = screenWidth`, bringing sessions to `x = 0`. Right swipe from Intent opens it; left swipe from Sessions closes it.

`dragX` from screen gestures only applies to the horizontal track when `onIntentSV` (a shared value) is true — i.e., when on Intent or Sessions. This prevents the sessions panel from peeking in during horizontal swipes on Page/DeepDive layers.

### Dual-context pattern (V2 only)
`GestureNavigatorV2` wraps its tree in TWO contexts:
1. `NavigatorContext.Provider` (V1-compatible interface) — so shared screens (`HomeScreen`, `SessionsScreen`) can call `useNavigator()` without knowing which version they're in.
2. `NavigatorContextV2.Provider` — for V2-specific screens (`PageScreen`).

Do not break this. If you add a new shared screen it should use `useNavigator()`. If you add a V2-only screen it should use `useNavigatorV2()`.

### Key files
| File | Purpose |
|---|---|
| `App.tsx` | Root: GestureHandlerRootView + SafeAreaProvider + version toggle |
| `src/navigator/GestureNavigator.tsx` | V1: 4-layer 2D animated stack |
| `src/navigator/GestureNavigatorV2.tsx` | V2: 2-layer + tab track |
| `src/navigator/NavigatorContext.ts` | V1 context type + `useNavigator()` hook |
| `src/navigator/NavigatorContextV2.ts` | V2 context type + `Tab` interface + `useNavigatorV2()` hook |
| `src/screens/HomeScreen.tsx` | Shared — works in V1 and V2 |
| `src/screens/SessionsScreen.tsx` | Shared — works in V1 and V2 |
| `src/screens/PageScreen.tsx` | V2 only — placeholder, replace with WebView |
| `src/screens/DeepDiveScreen.tsx` | V1 only — placeholder, replace with WebView |
| `src/screens/ProcessingScreen.tsx` | V1 only — AI loading animation |
| `src/screens/ResultsScreen.tsx` | V1 only — result card carousel |
| `src/constants/tokens.ts` | All design tokens |
| `src/components/Icon.tsx` | Full SVG icon set (react-native-svg) |
| `src/components/VersionToggle.tsx` | V1/V2 switcher — testing only, remove before shipping |

---

## WebView integration (next task)

Apple requires all iOS browsers to use WebKit. In React Native this means `react-native-webview`, which wraps `WKWebView` on iOS automatically — satisfying App Store guideline 2.5.6.

### Install
```bash
npx expo install react-native-webview
```

### V2 implementation (PageScreen)
Replace `ContentTab` and `LoadingTab` with a real `WebView`. Key requirements:
- Each tab is a `WebView` instance that stays **mounted even when not active** — use `display: 'none'` / `pointerEvents: 'none'` on inactive tabs, never unmount them. This keeps pages loaded when switching tabs.
- `allowsBackForwardNavigationGestures={false}` — we handle all gestures ourselves.
- No scroll indicators, no native browser chrome of any kind.
- Track `canGoBack` via `onNavigationStateChange`. Swipe-down from Page should call `webviewRef.goBack()` if `canGoBack` is true, and only navigate back to Intent when there's no more page history.
- Add a `url` field to the `Tab` interface in `NavigatorContextV2.ts`.

### URL detection in HomeScreen
When user submits from the intent input, detect intent type:
- **URL**: contains a dot, no spaces, OR starts with `http`/`https` → load directly in WebView, skip Processing
- **NL query**: everything else → run AI/Processing flow (for now, fallback to `https://www.google.com/search?q=encodeURIComponent(query)`)

### V1 implementation (DeepDiveScreen)
Replace the static scrollable content with a `WebView`. The URL can be hardcoded for now until the AI backend is real.

---

## Design system rules

### Colors
| Token | Value | Use |
|---|---|---|
| `ACCENT` | `#7F77DD` | Primary accent — one color throughout |
| `BG_STAGE` | `#0a0a0d` | Background |
| `POSITIVE` | `#5DD4C0` | Success / teal |
| `WARM` | `#E8A87C` | Sand accent |
| `ROSE` | `#D77FB6` | Rose accent |
| `BLUE_TAG` | `#7AA8E0` | Blue accent |

Tag accents (teal/sand/rose/blue) are only used as 3px left borders on cards or small chip accents — never as fills, never as type color above 12px.

All tokens are in `src/constants/tokens.ts`. Never hardcode color values in components.

### Typography
- System font stack (`-apple-system` / SF Pro on iOS). Never import a custom font.
- Minimum content text size: 13px. Eyebrows can go to 10-11px if uppercase + tracked out.
- Key sizes: 26px/600 (display), 22px/500 (processing echo), 19px/600 (card name), 14px (body), 11px (eyebrow/caption).

### Spacing and radius
- 4px base. Common values: 8, 12, 14, 16, 18, 20, 24. Screen horizontal padding: 24px.
- Primary card radius: 22-24px. Secondary cards/rows: 14px. Pills: 999. Action buttons: 14px.

### Code conventions
- No inline styles — always `StyleSheet.create()`
- No `any` types unless absolutely unavoidable
- No new dependencies without checking if existing ones already cover the use case
- `gap` in StyleSheet is fine (RN 0.71+, we're on 0.81.5)
- `inset` shorthand does NOT work in RN — use explicit `top/left/right/bottom: 0`

---

## What not to do
- Do not add a visible URL bar, tab grid, or any traditional browser chrome — the gesture IS the navigation
- Do not merge V1 and V2 into one navigator — keep them separate until the owner decides which to ship
- Do not remove `VersionToggle` until a version is chosen
- Do not change the gesture mechanics (threshold, rubber-band formula, axis lock) without explicit instruction
- Do not add `react-native-worklets` at a version higher than `0.5.1` — it will break the Reanimated 4 setup
- Do not use `expo-router` — this app has no URL-based routing, `App.tsx` is the single entry point
