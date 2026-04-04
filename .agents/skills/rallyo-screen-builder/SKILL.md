---
name: rallyo-screen-builder
description: >
  Step-by-step process for building a complete Rallyo screen from scratch —
  from scaffolding through styling to integration. Covers the full workflow:
  theme setup, component creation, screen assembly, and navigation wiring.
---

# Skill: Rallyo Screen Builder

## When to Use This Skill
Use this skill when building any new screen for the Rallyo app, or when
significantly refactoring an existing one. Follow all steps in order.

---

## Prerequisites

Before using this skill:
1. Read `.agents/design_system.md` — know the color and typography tokens
2. Read `.agents/dev_guidelines.md` — know the architecture and Metrics rules
3. Read `.agents/skills/rallyo-design-fidelity/SKILL.md` — know the checklist
4. Use `view_file` on the relevant Stitch screenshot for the target screen

---

## Step 1: Confirm Theme Files Exist

Check that these files exist in `app/theme/`. If any are missing, create them per
`.agents/dev_guidelines.md` specs:

- [ ] `app/theme/colors.ts`
- [ ] `app/theme/metrics.ts`
- [ ] `app/theme/typography.ts`
- [ ] `app/theme/spacing.ts`
- [ ] `app/theme/index.ts` (re-exports all)

```typescript
// app/theme/index.ts
export { Colors } from './colors';
export { Typography } from './typography';
export { Spacing } from './spacing';
export { default as Metrics } from './metrics';
```

---

## Step 2: Confirm tsconfig Path Alias

`tsconfig.json` must have:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

And `babel.config.js` (or `babel.config.ts`) must support the alias:
```javascript
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: [
    ['module-resolver', {
      root: ['.'],
      alias: { '@': '.' }
    }]
  ]
};
```

---

## Step 3: Build Required Atoms First

Before building the screen, identify which atoms you need. Create missing ones:

### Text Atom (`app/components/atoms/Text.tsx`)
```typescript
import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { Typography } from '@/app/theme/typography';
import { Colors } from '@/app/theme/colors';

type Variant = keyof typeof Typography;

interface ThemedTextProps extends TextProps {
  variant?: Variant;
  color?: string;
}

export const Text = ({ variant = 'bodyLarge', color, style, ...props }: ThemedTextProps) => (
  <RNText
    style={[Typography[variant], { color: color ?? Colors.onSurface }, style]}
    {...props}
  />
);
```

### Button Atom (`app/components/atoms/Button.tsx`)
Three variants: `primary` (gradient), `ghost`, `destructive` (text only).

### Badge Atom (`app/components/atoms/Badge.tsx`)
Variants: `winner`, `server`, `matchType`, `status`.

---

## Step 4: Build Required Molecules

After atoms, identify required molecules for this screen and create them.
Each molecule:
- Accepts only props (no hooks, no service calls)
- Uses atoms internally
- All styles via Metrics + Spacing

---

## Step 5: Build the Screen

Create `app/screens/<ScreenName>Screen.tsx`.

### Screen Template
```typescript
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/app/theme/colors';
import { Spacing } from '@/app/theme/spacing';
import Metrics from '@/app/theme/metrics';

export const ScreenNameScreen = () => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Screen content */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.base,
  },
});
```

### Mandatory Screen Rules
1. `backgroundColor: Colors.background` on root `View`
2. `useSafeAreaInsets()` for top/bottom safe area — never hardcode
3. All numbers through Metrics
4. Header matches Stitch exactly (logo placement, icons, back button)
5. Tab bar: ONLY on Home and History screens

---

## Step 6: Wire Navigation

After building the screen:

1. Register in the appropriate navigator (`app/navigation/`)
2. Confirm the correct tab + stack hierarchy (see dev_guidelines.md §6)
3. Pass any required params via TypeScript-typed `RootStackParamList`

```typescript
// app/navigation/types.ts
export type MatchStackParamList = {
  Home: undefined;
  CreateMatch: undefined;
  Scoring: { matchId: number };
};

export type HistoryStackParamList = {
  History: undefined;
  Scorecard: { matchId: number };
};
```

---

## Step 7: Run Design Fidelity Checklist

Go through every item in `.agents/skills/rallyo-design-fidelity/SKILL.md` → Step 3.
Do NOT skip this step.

---

## Step 8: Smoke Test

After wiring navigation:
1. Confirm screen loads without crash
2. Confirm background color is `#0A0E1A` (dark navy)
3. Confirm fonts are loading (Inter family)
4. Confirm safe area padding works
5. Confirm navigation forward/back works

---

## Common Patterns Reference

### Linear Gradient Button
```tsx
import { LinearGradient } from 'expo-linear-gradient';
<LinearGradient
  colors={[Colors.primary, Colors.primaryContainer]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 1 }}
  style={styles.buttonGradient}
>
  <Text variant="labelLarge" color={Colors.onPrimary}>START GAME</Text>
</LinearGradient>
```

### Score Pop Animation
```tsx
import { useRef } from 'react';
import { Animated } from 'react-native';

const scaleAnim = useRef(new Animated.Value(1)).current;

const animateScore = () => {
  Animated.sequence([
    Animated.timing(scaleAnim, { toValue: 1.15, duration: 100, useNativeDriver: true }),
    Animated.timing(scaleAnim, { toValue: 1.0, duration: 100, useNativeDriver: true }),
  ]).start();
};

// Apply:
<Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
  <Text variant="displayLarge">{score}</Text>
</Animated.View>
```

### Server Glow Badge
```tsx
<View style={styles.serverBadge}>
  <Text variant="labelMedium" color={Colors.primary}>
    {serverName} • SERVER
  </Text>
</View>

// Style:
serverBadge: {
  backgroundColor: `${Colors.primary}26`,  // 15% opacity
  borderWidth: 1,
  borderColor: `${Colors.primary}4D`,       // 30% opacity
  borderRadius: Metrics.scale(999),
  paddingHorizontal: Metrics.scale(10),
  paddingVertical: Metrics.scale(4),
  // Shadow / glow via shadowColor on iOS, elevation on Android
  shadowColor: Colors.primary,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.4,
  shadowRadius: 8,
  elevation: 4,
}
```

### Momentum Bar
```tsx
<LinearGradient
  colors={[Colors.error, Colors.primary]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  style={styles.momentumBar}
/>

momentumBar: {
  height: Metrics.scale(4),
  borderRadius: Metrics.scale(999),
  // No container background — raw on screen background
}
```
