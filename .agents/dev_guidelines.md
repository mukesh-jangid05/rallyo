# Rallyo — Developer Guidelines

## 1. Architecture: Atomic Design

```
app/
├── components/
│   ├── atoms/          ← Smallest units (Text, Button, Badge, Icon)
│   ├── molecules/      ← Composed atoms (ScoreCard, MatchCard, PlayerInput)
│   └── organisms/      ← Complex sections (ScoreBoard, MatchHeader, PointLog)
├── screens/            ← Full screens (HomeScreen, CreateMatchScreen, etc.)
├── services/           ← Business logic (database.ts, matchService.ts)
├── hooks/              ← Custom hooks (useMatch, useScoring, useHistory)
├── navigation/         ← Navigator setup (AppNavigator.tsx, TabNavigator.tsx)
├── theme/              ← Design tokens (colors.ts, typography.ts, metrics.ts, spacing.ts)
└── utils/              ← Helpers (formatDate.ts, scoreUtils.ts)
```

**Rule**: Every component MUST use the `theme/` tokens — never inline magic numbers.

---

## 2. Responsiveness — Metrics Utility (MANDATORY)

All dimensions MUST go through the Metrics utility. **No hardcoded pixel values.**

### File: `app/theme/metrics.ts`
```typescript
import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base design dimensions: iPhone 14 Pro (390×844)
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

export const scale = (size: number): number =>
  Math.round((SCREEN_WIDTH / BASE_WIDTH) * size);

export const verticalScale = (size: number): number =>
  Math.round((SCREEN_HEIGHT / BASE_HEIGHT) * size);

export const moderateScale = (size: number, factor = 0.5): number =>
  Math.round(size + (scale(size) - size) * factor);

export const fontScale = (size: number): number =>
  Math.round(PixelRatio.getFontScale() > 1 ? size : moderateScale(size, 0.3));

export const Metrics = {
  scale,
  verticalScale,
  moderateScale,
  fontScale,
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  isSmallDevice: SCREEN_HEIGHT < 700,
};

export default Metrics;
```

### Usage Pattern
```typescript
// ✅ Always do this
import Metrics from '@/theme/metrics';

const styles = StyleSheet.create({
  card: {
    padding: Metrics.scale(16),
    borderRadius: Metrics.scale(12),
    marginBottom: Metrics.verticalScale(12),
  },
  scoreText: {
    fontSize: Metrics.fontScale(72),
    lineHeight: Metrics.fontScale(80),
  },
  button: {
    height: Metrics.verticalScale(52),
    borderRadius: Metrics.scale(12),
  },
});

// ❌ Never do this
const badStyles = StyleSheet.create({
  card: { padding: 16 },  // FORBIDDEN
});
```

---

## 3. Theme Files

### `app/theme/colors.ts`
```typescript
export const Colors = {
  // Backgrounds
  background:              '#0A0E1A',
  surfaceContainerLow:     '#0E1320',
  surfaceContainer:        '#141928',
  surfaceContainerHigh:    '#1A1F2F',
  surfaceContainerHighest: '#202537',
  surfaceBright:           '#252B3F',

  // Primary
  primary:          '#3FFF8B',
  primaryContainer: '#13EA79',
  primaryDim:       '#24F07E',

  // Secondary/Team B
  tertiary:          '#7AE6FF',
  tertiaryContainer: '#00DCFD',

  // Text
  onSurface:        '#E2E4F6',
  onSurfaceVariant: '#A7AABB',
  onPrimary:        '#005D2C',

  // Error
  error:    '#FF716C',
  errorDim: '#D7383B',

  // Borders
  outline:        '#717584',
  outlineVariant: '#444756',
} as const;
```

### `app/theme/typography.ts`
```typescript
import Metrics from './metrics';

export const Typography = {
  displayLarge: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: Metrics.fontScale(72),
    letterSpacing: -0.04 * Metrics.fontScale(72),
    lineHeight: Metrics.fontScale(80),
  },
  displayMedium: {
    fontFamily: 'Inter_800ExtraBold',
    fontSize: Metrics.fontScale(48),
    letterSpacing: -0.04 * Metrics.fontScale(48),
  },
  headlineLarge: {
    fontFamily: 'Inter_700Bold',
    fontSize: Metrics.fontScale(28),
    letterSpacing: -0.01 * Metrics.fontScale(28),
  },
  headlineMedium: {
    fontFamily: 'Inter_700Bold',
    fontSize: Metrics.fontScale(22),
  },
  bodyLarge: {
    fontFamily: 'Inter_400Regular',
    fontSize: Metrics.fontScale(16),
    lineHeight: Metrics.fontScale(24),
  },
  bodyMedium: {
    fontFamily: 'Inter_400Regular',
    fontSize: Metrics.fontScale(14),
    lineHeight: Metrics.fontScale(20),
  },
  labelLarge: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: Metrics.fontScale(13),
    letterSpacing: 0.05 * Metrics.fontScale(13),
    textTransform: 'uppercase' as const,
  },
  labelMedium: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: Metrics.fontScale(11),
    letterSpacing: 0.05 * Metrics.fontScale(11),
    textTransform: 'uppercase' as const,
  },
} as const;
```

### `app/theme/spacing.ts`
```typescript
import Metrics from './metrics';

export const Spacing = {
  xs:   Metrics.scale(4),
  sm:   Metrics.scale(8),
  md:   Metrics.scale(12),
  base: Metrics.scale(16),
  lg:   Metrics.scale(20),
  xl:   Metrics.scale(24),
  xl2:  Metrics.scale(32),
  xl3:  Metrics.scale(48),
} as const;
```

---

## 4. Database Schema (SQLite)

### File: `app/services/database.ts`

```typescript
// Tables
CREATE TABLE IF NOT EXISTS matches (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  type             TEXT NOT NULL,        -- 'singles' | 'doubles'
  player1_name     TEXT NOT NULL,
  player2_name     TEXT NOT NULL,
  player3_name     TEXT,                 -- doubles only
  player4_name     TEXT,                 -- doubles only
  team1_score      INTEGER DEFAULT 0,
  team2_score      INTEGER DEFAULT 0,
  game_length      INTEGER NOT NULL,     -- 11 | 15 | 21
  status           TEXT DEFAULT 'active', -- 'active' | 'completed'
  winner           TEXT,
  current_server   TEXT,                 -- player identifier
  serving_team     INTEGER,             -- 1 or 2 (doubles)
  undo_count       INTEGER DEFAULT 0,    -- limit: 3
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS score_events (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  match_id         INTEGER NOT NULL REFERENCES matches(id),
  event_type       TEXT NOT NULL,        -- 'point' | 'side_out' | 'undo'
  scoring_team     INTEGER,              -- 1 or 2
  scoring_player   TEXT,
  team1_score      INTEGER NOT NULL,
  team2_score      INTEGER NOT NULL,
  server           TEXT,
  timestamp        TEXT NOT NULL
);
```

---

## 5. Scoring Rules (Pickleball MVP)

### Singles
- Server scores → server keeps serving
- Server loses rally → **side-out**: opponent becomes server
- Win: reach `game_length` with ≥ 2 point lead (or just reach the score for MVP simplicity)

### Doubles
- **Service sequence**: Team serves starting with player on right side
- After first service of match: Team 1 gets only 1 serve to start (prevents advantage)
- Win rally while serving → score point, keep serve
- Lose rally while serving → side-out: other team serves from right side
- Server numbers (1/2 per team): tracked by `current_server` field

### State Transitions
```
CREATED → ACTIVE (on first point) → COMPLETED (score reaches game_length)
```

### Undo Rules (MVP)
- Max **3 undos** per match (`undo_count` field tracks this)
- Undo deletes the last `score_events` row and recalculates state from remaining events
- Show count of remaining undos on scorer screen

---

## 6. Navigation Structure

```typescript
// Tab Navigator (root)
<Tabs>
  <Tab name="Match" />    // HomeScreen → CreateMatchScreen → ScoringScreen
  <Tab name="History" />  // HistoryScreen → ScorerCardScreen
</Tabs>

// Match Stack (inside Match tab)
<Stack>
  <Screen name="Home" component={HomeScreen} />
  <Screen name="CreateMatch" component={CreateMatchScreen} />
  <Screen name="Scoring" component={ScoringScreen} />
</Stack>

// History Stack (inside History tab)
<Stack>
  <Screen name="History" component={HistoryScreen} />
  <Screen name="Scorecard" component={ScorecardScreen} />
</Stack>
```

- Tab bar ONLY visible on HomeScreen and HistoryScreen
- ScoringScreen and ScorecardScreen = stack-pushed (no tab bar)

---

## 7. Component Patterns

### Atoms (simple, no business logic)
- `Text` — themed typography wrapper
- `Button` — primary / ghost / destructive variants
- `Badge` — winner, server, match-type badges
- `Icon` — icon wrapper (use @expo/vector-icons Ionicons)
- `Divider` — service change separator (text, no line)

### Molecules (composed, props-only)
- `ScoreDisplay` — large score number with glow
- `MatchCard` — history list item
- `PlayerInput` — labeled text input with avatar placeholder
- `GameLengthSelector` — 11/15/21 pill selector
- `MatchTypeToggle` — singles/doubles toggle
- `MomentumBar` — full-width gradient bar
- `PointLogRow` — single event row in scorecard

### Organisms (connected to state/service)
- `ScoreBoard` — live score for both teams with server indicator
- `ScoringControls` — +/- buttons, side-out, undo
- `MatchInProgressCard` — home screen resume/abandon card
- `PointLog` — scrollable scorecard event list

---

## 8. Stitch Screen Fidelity Rules

**Every screen MUST match the Stitch design exactly:**

1. **Home**: RALLYO logo only in header (no icon right side), match card with RESUME + ABANDON MATCH red link, START NEW MATCH full-width green, stats cards, 2-tab bottom bar
2. **Create Match**: back header, SINGLES/DOUBLES toggle, 11/15/21 selector, player inputs with VS divider, START GAME button
3. **Scoring**: GAME X · TO [N] header, server badge, side-by-side giant scores, serving card highlighted, control buttons, momentum bar, UNDO LAST POINT
4. **History**: HISTORY header, ALL/SINGLES/DOUBLES chips, match cards with winner badges, 2-tab bar
5. **Scorecard**: back + SCORECARD + BALLYO header, summary card, momentum bar, POINT LOG list, Share Result button

---

## 9. Code Quality Rules

- All TypeScript — no `any` types
- All styling via `StyleSheet.create()` with Metrics utility
- No inline styles except for trivial color overrides
- No magic numbers — use Spacing and Metrics
- Each screen file: `<ScreenName>Screen.tsx` in `app/screens/`
- Each component: `<ComponentName>.tsx` in appropriate atoms/molecules/organisms folder
- Export types from the file that defines them
- Use `useSafeAreaInsets()` for safe area handling — no hardcoded padding for status bar
