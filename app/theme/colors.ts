export const Colors = {
  // Backgrounds — surface hierarchy
  background:              '#0A0E1A',
  surfaceContainerLow:     '#0E1320',
  surfaceContainer:        '#141928',
  surfaceContainerHigh:    '#1A1F2F',
  surfaceContainerHighest: '#202537',
  surfaceBright:           '#252B3F',
  surfaceDim:              '#0A0E1A',

  // Primary accent — Electric Green
  primary:          '#3FFF8B',
  primaryContainer: '#13EA79',
  primaryDim:       '#24F07E',

  // Team B — Ice Blue
  tertiary:          '#7AE6FF',
  tertiaryContainer: '#00DCFD',

  // Text
  onSurface:        '#E2E4F6',
  onSurfaceVariant: '#A7AABB',
  onPrimary:        '#005D2C',
  onTertiary:       '#005360',

  // Error / Destructive
  error:    '#FF716C',
  errorDim: '#D7383B',
  abandon:  '#FF5252',

  // Borders
  outline:        '#717584',
  outlineVariant: '#444756',

  // Transparent helpers
  primaryGlow:    'rgba(63, 255, 139, 0.15)',
  primaryBorder:  'rgba(63, 255, 139, 0.30)',
  primaryGlow40:  'rgba(63, 255, 139, 0.40)',
  surfaceOverlay: 'rgba(20, 25, 40, 0.85)',
} as const;

export type ColorKey = keyof typeof Colors;
