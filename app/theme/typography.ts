import { TextStyle } from 'react-native';
import Metrics from './metrics';

export const Typography: Record<string, TextStyle> = {
  displayLarge: {
    fontSize: Metrics.fontScale(72),
    fontWeight: '800',
    letterSpacing: -2.5,
    lineHeight: Metrics.fontScale(80),
  },
  displayMedium: {
    fontSize: Metrics.fontScale(52),
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  headlineLarge: {
    fontSize: Metrics.fontScale(28),
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  headlineMedium: {
    fontSize: Metrics.fontScale(22),
    fontWeight: '700',
  },
  headlineSmall: {
    fontSize: Metrics.fontScale(18),
    fontWeight: '700',
  },
  bodyLarge: {
    fontSize: Metrics.fontScale(16),
    fontWeight: '400',
    lineHeight: Metrics.fontScale(24),
  },
  bodyMedium: {
    fontSize: Metrics.fontScale(14),
    fontWeight: '400',
    lineHeight: Metrics.fontScale(20),
  },
  bodySmall: {
    fontSize: Metrics.fontScale(12),
    fontWeight: '400',
    lineHeight: Metrics.fontScale(18),
  },
  labelLarge: {
    fontSize: Metrics.fontScale(13),
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  labelMedium: {
    fontSize: Metrics.fontScale(11),
    fontWeight: '600',
    letterSpacing: 0.7,
  },
  labelSmall: {
    fontSize: Metrics.fontScale(10),
    fontWeight: '600',
    letterSpacing: 0.5,
  },
};

export type TypographyVariant = keyof typeof Typography;
