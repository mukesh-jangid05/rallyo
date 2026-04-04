---
name: rallyo-design-fidelity
description: >
  Enforces pixel-accurate implementation of the Court Velocity design system for the Rallyo
  pickleball scorer app. Use this skill whenever building or editing any UI component or screen
  to ensure it exactly matches the approved Stitch designs.
---

# Skill: Rallyo Design Fidelity

## When to Use This Skill
Apply this skill for every UI file you create or edit in the Rallyo project. It ensures
the implementation exactly matches the Stitch-approved "Court Velocity / Kinetic Electric"
design system.

---

## Step 1: Read the Design System

Before writing any component or screen code:

1. Open and read `.agents/design_system.md` — memorize the:
   - Color tokens (surface hierarchy, primary green, text values)
   - Typography scale (Display, Headline, Body, Label with exact weights/sizes)
   - Spacing tokens (xs through 3xl)
   - Border radius tokens
   - Component-specific specs for the element you're building

2. Open and read `.agents/dev_guidelines.md` — confirm:
   - The correct Metrics utility usage pattern
   - The component category (atom/molecule/organism) for the element
   - The screen-specific fidelity rules for the screen you're building

---

## Step 2: Reference the Stitch Screenshots

For every **screen** you build, reference the corresponding screenshot:

| Screen | Screenshot Path |
|--------|----------------|
| Home | `/Users/mukesh/.gemini/antigravity/brain/d182303d-a85f-425b-b71b-6b153edf6dc7/screen_home_final_1775276371300.png` |
| Create Match | `/Users/mukesh/.gemini/antigravity/brain/d182303d-a85f-425b-b71b-6b153edf6dc7/screen_create_match_1775275441068.png` |
| Live Scoring | `/Users/mukesh/.gemini/antigravity/brain/d182303d-a85f-425b-b71b-6b153edf6dc7/screen_scoring_1775275455021.png` |
| History | `/Users/mukesh/.gemini/antigravity/brain/d182303d-a85f-425b-b71b-6b153edf6dc7/screen_history_final_1775276384206.png` |
| Scorecard | `/Users/mukesh/.gemini/antigravity/brain/d182303d-a85f-425b-b71b-6b153edf6dc7/screen_scorecard_final_1775276398838.png` |

Use `view_file` to visually inspect the screenshot before coding the screen.

---

## Step 3: Design Fidelity Checklist

Before marking any screen implementation complete, verify each item:

### Colors
- [ ] Background is `#0A0E1A` — NOT black, NOT dark gray
- [ ] Cards use `#141928` (surface_container)
- [ ] Primary accent is `#3FFF8B` (or `#13EA79` for gradient)
- [ ] All text uses `#E2E4F6` — never `#FFFFFF`
- [ ] Muted text uses `#A7AABB`
- [ ] Destructive actions use `#FF716C` (error) or `#FF5252`
- [ ] No 1px solid borders for structure — spacing/tone only

### Typography
- [ ] Score numbers use `Inter_800ExtraBold` at 72sp+ (Display style)
- [ ] Player names use `Inter_700Bold`
- [ ] Labels are ALL CAPS with Inter_600SemiBold
- [ ] Font sizes go through `Metrics.fontScale()`

### Layout & Responsiveness
- [ ] ALL padding/margin/fontSize goes through Metrics utility
- [ ] No hardcoded pixel values anywhere in the file
- [ ] `useSafeAreaInsets()` used for safe area padding
- [ ] Component tested/considered for small devices (iPhone SE, 375px wide)

### Components — Screen Specific Rules
- [ ] **Home**: No profile icon in header. "ABANDON MATCH" red text link below RESUME button
- [ ] **Home**: Exactly 2 bottom tabs (Match + History)
- [ ] **Create Match**: THREE selector buttons for game length (11, 15, 21)
- [ ] **Scoring**: Server badge glows green. Serving card has green top accent
- [ ] **Scoring**: Undo button shows remaining count (max 3)
- [ ] **History**: ALL/SINGLES/DOUBLES filter chips work
- [ ] **History**: Exactly 2 bottom tabs (Match + History — history active)
- [ ] **Scorecard**: No tab bar (pushed stack screen)
- [ ] **Scorecard**: Full point-by-point log with service-change dividers

### Animations & Feedback
- [ ] Score change: scale pop animation applied to ScoreDisplay
- [ ] Point scored: `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)`
- [ ] Game end: `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)`
- [ ] Tab switch: fade transition configured in navigator

---

## Step 4: Responsiveness Verification

When implementing any component, explicitly check:

1. **Width breakpoints**: Does it look correct at 375px (iPhone SE) and 430px (iPhone Pro Max)?
2. **Height breakpoints**: Does it work at 667px (iPhone 8) and 932px (iPhone Pro Max)?
3. **Text scaling**: Is text size going through `Metrics.fontScale()`? Does it NOT break layout when system font scale is 1.2?

Use this guard in styles:
```typescript
// Good pattern for text that must fit in constrained space
numberOfLines={1}
adjustsFontSizeToFit={true}
minimumFontScale={0.7}
```

---

## Step 5: Import Pattern

Always use these canonical imports in components:

```typescript
import { Colors } from '@/theme/colors';
import { Typography } from '@/theme/typography';
import { Spacing } from '@/theme/spacing';
import Metrics from '@/theme/metrics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
```

Ensure `tsconfig.json` has path alias `"@/*": ["app/*"]` or `"@/*": ["./*"]` configured.

---

## Step 6: Final Review

After implementing:

1. Compare side-by-side with the Stitch screenshot using `view_file`
2. Check for any color, font weight, or spacing deviations
3. Confirm no hardcoded pixel values exist (grep for obvious ones):
   ```
   grep -r "padding: [0-9]" app/
   grep -r "fontSize: [0-9]" app/
   grep -r "margin: [0-9]" app/
   ```
4. Confirm the `Metrics.scale()` / `Metrics.fontScale()` wrappers are applied everywhere
