import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme';
import { Spacing, Radius } from '../../theme/spacing';
import { Text } from './Text';

type BadgeVariant = 'winner' | 'server' | 'matchType' | 'status' | 'filter';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  active?: boolean;
  style?: ViewStyle;
}

export const Badge = ({ label, variant = 'status', active = true, style }: BadgeProps) => {
  switch (variant) {
    case 'winner':
      return (
        <View style={[styles.winner, style]}>
          <Text variant="labelSmall" color={Colors.primary}>
            {label}
          </Text>
        </View>
      );

    case 'server':
      return (
        <View style={[styles.server, style]}>
          <Text variant="labelMedium" color={Colors.primary}>
            {label}
          </Text>
        </View>
      );

    case 'matchType':
      return (
        <View style={[styles.matchType, style]}>
          <Text variant="labelSmall" color={Colors.onSurfaceVariant} uppercase>
            {label}
          </Text>
        </View>
      );

    case 'status':
      return (
        <View style={[styles.status, active && styles.statusActive, style]}>
          <Text variant="labelSmall" color={active ? Colors.primary : Colors.onSurfaceVariant} uppercase>
            {label}
          </Text>
        </View>
      );

    case 'filter':
      return (
        <View style={[styles.filter, active && styles.filterActive, style]}>
          <Text
            variant="labelMedium"
            color={active ? Colors.onPrimary : Colors.onSurfaceVariant}
            uppercase
          >
            {label}
          </Text>
        </View>
      );

    default:
      return null;
  }
};

const styles = StyleSheet.create({
  winner: {
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Metrics.scale(4),
    alignSelf: 'flex-start',
  },
  server: {
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Metrics.scale(5),
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: Metrics.scale(8),
    elevation: 4,
    alignSelf: 'center',
  },
  matchType: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Metrics.scale(2),
    alignSelf: 'flex-start',
  },
  status: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Metrics.scale(3),
    alignSelf: 'flex-start',
  },
  statusActive: {
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  filter: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.base,
    paddingVertical: Metrics.scale(8),
  },
  filterActive: {
    backgroundColor: Colors.primary,
  },
});
