<p align="center">
  <img src="assets/icon.png" alt="Rallyo Logo" width="120" height="120" />
</p>

<h1 align="center">🏓 Rallyo</h1>

<p align="center">
  <strong>A premium pickleball scoring companion — built for the court.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-54-000020?style=flat-square&logo=expo" />
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript" />
  <img src="https://img.shields.io/badge/License-Private-lightgrey?style=flat-square" />
</p>

---

## ✨ Overview

**Rallyo** is a sleek, dark-themed mobile app for tracking pickleball scores in real time. Whether you're playing singles or doubles, Rallyo keeps every point, every rally, and every match at your fingertips — no paper scorecards needed.

Built with the **"Court Velocity"** design system, the app delivers a premium, neon-accented experience that feels as fast as your game.

---

## 🎯 Key Features

| Feature | Description |
|---------|-------------|
| 🏏 **Singles & Doubles** | Full support for both match types with proper player/team management |
| ⚡ **Live Scoring** | Tap-to-score interface with instant haptic feedback |
| 🔄 **Undo Support** | Reverse the last point — mistakes happen |
| 📊 **Match History** | Browse completed matches with full scorecards |
| 🗄️ **Offline-First** | All data persisted locally via SQLite — no internet required |
| 🎨 **Dark UI** | Premium dark theme with electric-green and ice-blue accents |
| 📱 **iOS & Android** | Cross-platform with a single TypeScript codebase |

---

## 📸 Screens

| Home | Create Match | Live Scoring | Scorecard | History |
|------|-------------|-------------|-----------|---------|
| Dashboard with quick-start actions | Configure match type, players, and game length | Real-time score tracking with server indicators | Post-match summary and stats | Browse and review past matches |

---

## 🏗️ Architecture

Rallyo follows an **Atomic Design** component structure and clean separation of concerns.

```
Rallyo/
├── App.tsx                         # Root — DB init + navigation mount
├── index.ts                        # Entry point (registerRootComponent)
├── app/
│   ├── components/
│   │   ├── atoms/                  # Badge · Button · Text
│   │   ├── molecules/              # (composite components)
│   │   └── organisms/              # (screen-level composites)
│   ├── hooks/                      # Custom React hooks
│   ├── navigation/
│   │   ├── AppNavigator.tsx        # Stack + Bottom-tab navigator
│   │   └── types.ts                # Navigation param types
│   ├── screens/
│   │   ├── HomeScreen.tsx          # Landing dashboard
│   │   ├── CreateMatchScreen.tsx   # Match setup form
│   │   ├── ScoringScreen.tsx       # Live scoring interface
│   │   ├── ScorecardScreen.tsx     # Post-game scorecard
│   │   └── HistoryScreen.tsx       # Match history list
│   ├── services/
│   │   ├── database.ts             # SQLite schema & queries
│   │   ├── matchService.ts         # Business logic for scoring
│   │   └── types.ts                # Data models & interfaces
│   ├── theme/
│   │   ├── colors.ts               # Court Velocity color palette
│   │   ├── typography.ts           # Font families & text styles
│   │   ├── spacing.ts              # Spacing scale & layout tokens
│   │   ├── metrics.ts              # Device metrics & breakpoints
│   │   └── index.ts                # Theme barrel export
│   └── utils/                      # General utilities
├── assets/                         # Icons, splash, and static images
├── app.json                        # Expo configuration
├── tsconfig.json                   # TypeScript config
└── package.json                    # Dependencies & scripts
```

---

## 🎨 Design System — Court Velocity

Rallyo uses a custom design system called **Court Velocity**, optimized for dark environments and outdoor glare.

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `background` | `#0A0E1A` | App background |
| `primary` | `#3FFF8B` | Electric Green — Team A, CTAs |
| `tertiary` | `#7AE6FF` | Ice Blue — Team B accent |
| `onSurface` | `#E2E4F6` | Primary text |
| `onSurfaceVariant` | `#A7AABB` | Secondary text |
| `error` | `#FF716C` | Destructive actions |

### Surface Hierarchy

```
background (#0A0E1A)
  └─ surfaceContainerLow (#0E1320)
      └─ surfaceContainer (#141928)
          └─ surfaceContainerHigh (#1A1F2F)
              └─ surfaceContainerHighest (#202537)
                  └─ surfaceBright (#252B3F)
```

---

## 📦 Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Expo SDK 54](https://expo.dev) | Managed workflow & native modules |
| [React Native 0.81](https://reactnative.dev) | Cross-platform UI framework |
| [TypeScript 5.9](https://typescriptlang.org) | Static type safety |
| [React Navigation 7](https://reactnavigation.org) | Stack + Bottom-tab navigation |
| [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) | Offline-first local database |
| [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) | Tactile scoring feedback |
| [Expo Linear Gradient](https://docs.expo.dev/versions/latest/sdk/linear-gradient/) | Gradient backgrounds & cards |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** or **yarn**
- **Expo CLI** (`npx expo`)
- **Xcode** (for iOS) or **Android Studio** (for Android)

### Installation

```bash
# Clone the repository
git clone https://github.com/mukesh-jangid05/rallyo.git
cd rallyo

# Install dependencies
npm install
```

### Running the App

```bash
# Start the Expo dev server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run in web browser
npm run web
```

### Building for Production

```bash
# Create a native iOS build
npx expo run:ios --configuration Release

# Create a native Android build
npx expo run:android --variant release
```

---

## 🗃️ Data Model

### Match

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Auto-increment primary key |
| `type` | `'singles' \| 'doubles'` | Match format |
| `player1_name` – `player4_name` | `string` | Player names (3 & 4 for doubles) |
| `team1_score` / `team2_score` | `number` | Current scores |
| `game_length` | `11 \| 15 \| 21` | Points to win |
| `status` | `'active' \| 'completed'` | Match state |
| `winner` | `string?` | Winning player/team |
| `current_server` | `string?` | Active server name |
| `undo_count` | `number` | Number of undos used |

### ScoreEvent

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Auto-increment primary key |
| `match_id` | `number` | Foreign key → Match |
| `event_type` | `'point' \| 'side_out' \| 'undo'` | Event classification |
| `scoring_team` | `number?` | Team that scored (1 or 2) |
| `team1_score` / `team2_score` | `number` | Score snapshot at event time |

---

## 📁 Project Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `npm start` | Launch Expo dev server |
| `ios` | `npm run ios` | Build & run on iOS |
| `android` | `npm run android` | Build & run on Android |
| `web` | `npm run web` | Open in web browser |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feat/your-feature`
3. **Commit** your changes: `git commit -m "feat: add your feature"`
4. **Push** to the branch: `git push origin feat/your-feature`
5. **Open** a Pull Request

### Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Usage |
|--------|-------|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation only |
| `style:` | Formatting, no logic change |
| `refactor:` | Code change that neither fixes a bug nor adds a feature |
| `chore:` | Maintenance tasks |

---

## 📄 License

This project is **private** and not currently licensed for public distribution.

---

<p align="center">
  Built with ❤️ for the pickleball community
</p>
