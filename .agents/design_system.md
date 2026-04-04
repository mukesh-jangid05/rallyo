# Court Velocity Design System — Rallyo Pickleball Scorer

## 1. Identity & Creative North Star: "The Neon Pulse"

Rallyo is a **high-energy pickleball scoring app** built for the court. The aesthetic is
**Kinetic Electric** — a premium dark-mode UI with electric green accents. Everything must
feel fast, readable in bright sunlight, and alive.

Key principles:
- **Kinetic Energy + Deep Contrast** — dark navy base, neon green accents
- **Glow Architecture** — light emanates FROM elements, it doesn't sit on them
- **No-Line Rule** — structural separation via background tone shifts, NOT 1px borders
- **Asymmetry for motion** — elements can bleed over card edges to imply action

---

## 2. Color Palette

```
// Backgrounds (surface hierarchy)
background:                #0A0E1A   ← Base layer — "Abyssal Navy"
surface_container_low:     #0E1320   ← Subtle groupings
surface_container:         #141928   ← Standard cards, scoreboards
surface_container_high:    #1A1F2F   ← Slightly elevated cards
surface_container_highest: #202537   ← Modals, active highlights
surface_bright:            #252B3F   ← Elevated overlays

// Primary Accent — "Electric Green"
primary:           #3FFF8B
primary_container: #13EA79
primary_dim:       #24F07E
primary_fixed:     #3FFF8B

// Secondary — "Team B Ice Blue"
tertiary:           #7AE6FF
tertiary_container: #00DCFD

// Text
on_surface:         #E2E4F6   ← Primary text (never pure white)
on_surface_variant: #A7AABB   ← Secondary / muted text
on_primary:         #005D2C   ← Text ON green buttons

// Error / Destructive
error:     #FF716C
error_dim: #D7383B

// Borders
outline:         #717584
outline_variant: #444756
```

### Surface Layering Rule
```
background (#0A0E1A)          ← Screen background
  └─ surface_container (#141928)     ← Cards
       └─ surface_bright (#252B3F)   ← Modals / active states
```

---

## 3. Typography

**Font Family**: `Inter` (loaded via expo-google-fonts or bundled)

| Role | Weight | Size | Letter Spacing | Usage |
|------|--------|------|----------------|-------|
| Display | 800/ExtraBold | 72–96sp | -0.04em | Score numbers |
| Headline LG | 700/Bold | 28–32sp | -0.02em | Player names, section titles |
| Headline SM | 700/Bold | 20–24sp | -0.01em | Card titles |
| Body LG | 400/Regular | 16sp | 0 | General content |
| Body SM | 400/Regular | 14sp | 0 | Metadata, timestamps |
| Label | 600/SemiBold | 11–13sp | +0.05em | ALL CAPS labels, chips |

### Hierarchy Strategy
- Score numbers → `primary` (#3FFF8B) green
- Secondary stats → `on_surface_variant` (#A7AABB)

---

## 4. Spacing

All spacing is **metrics-based** using the Metrics utility. No hardcoded pixel values.

| Token | Value (base) | Usage |
|-------|-------------|-------|
| xs | 4dp | Inline gaps |
| sm | 8dp | Component padding |
| md | 12dp | Card internal padding |
| base | 16dp | Screen horizontal padding |
| lg | 20dp | Section gap |
| xl | 24dp | Major block gap |
| 2xl | 32dp | Header padding |
| 3xl | 48dp | Hero sections |

---

## 5. Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| none | 0 | Dividers only |
| sm | 4dp | Small chips |
| md | 8dp | Default (cards, inputs) |
| lg | 12dp | Buttons, score cards |
| xl | 16dp | Modals |
| full | 999dp | Pills, avatars, FABs |

---

## 6. Components

### Primary Button
```
background: linear-gradient(135°, #3FFF8B → #13EA79)
text: #005D2C, Bold, 14sp, UPPERCASE, letter-spacing +0.05em
border-radius: 12dp
height: 52dp
```

### Ghost / Text Button
```
background: transparent
text: primary (#3FFF8B)
border: none (or outline_variant at 15% opacity)
```

### Destructive Text Link
```
text: error (#FF5252 / #FF716C)
background: transparent
size: 12–13sp
centered
```

### Cards
```
background: surface_container (#141928)
border-radius: 12dp
padding: 16dp
NO explicit border — depth from background contrast only
```

### Active/Server Card Border
```
border: 2px solid, primary at 40% opacity
```

### Chips / Filter Pills
```
active:   background #3FFF8B, text #005D2C
inactive: background surface_container_high, text on_surface_variant
border-radius: 999 (pill)
padding: 8dp 16dp
```

### Score Input / Text Input
```
background: surface_container_lowest / surface_container
border: none at rest; primary (#3FFF8B) glow on focus
border-radius: 8dp
padding: 14dp 16dp
text: on_surface (#E2E4F6)
```

### Bottom Tab Bar ("Pulse" Tab Bar)
```
background: surface_container (#141928) with blur effect
EXACTLY 2 tabs: Match | History
active icon: primary (#3FFF8B) with primary_dim glow
inactive icon: on_surface_variant (#A7AABB)
active indicator: small primary dot below icon (NO underline)
```

### Server/Active Badge
```
background: primary (#3FFF8B) at 15% opacity
border: 1px solid primary at 30% opacity
text: primary, Bold, 11sp, UPPERCASE
border-radius: 999
padding: 4dp 10dp
glow: box-shadow 0 0 8px primary at 40%
```

### Momentum Meter
```
Full-width horizontal bar
gradient: error (#FF716C) → primary (#3FFF8B), left to right
height: 4–6dp
border-radius: 999
NO container background — raw on screen background
```

### Winner Badge
```
background: primary at 12% opacity
border: 1px solid primary at 25%
text: primary, SemiBold, 11sp, "🏆 [Name] Won" or "• ALEX WON"
border-radius: 999
```

---

## 7. Screen-Specific Specs

### Home Screen
- Header: RALLYO logo left, NO right icon
- "MATCH IN PROGRESS" card includes RESUME MATCH + "ABANDON MATCH" red link below it
- Stats row: MATCH (active/green), HISTORY (inactive/gray) — 2 tabs only

### Create Match Screen
- Toggle: SINGLES ← → DOUBLES (pill segmented control)
- Game length: 11 | 15 | 21 pill buttons (single select)
- Player name inputs: dark field, placeholder muted, VS divider badge
- START GAME button: full-width primary gradient

### Live Scoring Screen
- Giant score numbers (Display style) side by side
- Serving card has green top accent + glow border
- "SERVING" label → "[NAME] • SERVER" glowing green pill
- −  subtract (ghost) | + add (large green) | ⇄ side-out per player/team
- Momentum meter bar full width
- "UNDO LAST POINT" ghost text button — max 3 undos
- NO tab bar visible (stack-pushed screen)

### History Screen
- Filter chips: ALL | SINGLES | DOUBLES
- Each card: match type badge, player names, score, winner badge, chevron →
- Tab bar: MATCH (inactive) | HISTORY (active/green)

### Scorecard Screen
- Back chevron + "SCORECARD" header
- Summary card: names, final score, winner badge, date, duration
- Full-width momentum bar
- "POINT LOG" scrollable list with service-change dividers
- "Share Result" ghost button
- NO tab bar visible (stack-pushed over History)

---

## 8. Animation & Interaction

- Score change: brief scale pop (1.0 → 1.15 → 1.0, 200ms) on score display
- Haptic feedback: `ImpactFeedbackStyle.Light` on every point, `Heavy` on game end
- Service change: slide-in animation on the server badge
- Tab switch: fade transition (200ms)
- Button press: opacity 0.7 feedback + scale 0.97

---

## 9. Do's & Don'ts

### ✅ Do
- Use `on_surface` (#E2E4F6) for ALL text — never `#FFFFFF`
- Use `xl` (24dp) spacing between major blocks
- Use `tertiary` (#7AE6FF) for Team B accent
- Respect surface layering — cards always on base background
- Apply glow effects for server indicator and leading score

### ❌ Don't
- Don't use 1px dividers — use spacing and tone instead
- Don't use sharp corners (min 8dp radius on all interactive elements)
- Don't hardcode pixel values — always use Metrics utility
- Don't add extra tabs — MVP has exactly 2: Match + History
- Don't show profile/account UI — no auth in MVP
