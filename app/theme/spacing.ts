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

export const Radius = {
  none: 0,
  sm:   Metrics.scale(4),
  md:   Metrics.scale(8),
  lg:   Metrics.scale(12),
  xl:   Metrics.scale(16),
  xl2:  Metrics.scale(20),
  full: 999,
} as const;
