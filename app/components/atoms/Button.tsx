import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme';
import { Spacing, Radius } from '../../theme/spacing';
import { Text } from './Text';

type ButtonVariant = 'primary' | 'ghost' | 'destructive' | 'secondary';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  fullWidth = false,
}: ButtonProps) => {
  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[fullWidth ? styles.fullWidth : undefined, style]}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.primaryContainer]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, disabled && styles.disabled]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.onPrimary} />
          ) : (
            <Text variant="labelLarge" color={Colors.onPrimary} uppercase>
              {label}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
        style={[styles.base, styles.secondary, fullWidth ? styles.fullWidth : undefined, style]}
      >
        <Text variant="labelLarge" color={Colors.primary} uppercase>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  if (variant === 'destructive') {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.7} style={style}>
        <Text variant="labelMedium" color={Colors.abandon} uppercase style={styles.destructiveText}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  // ghost
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} activeOpacity={0.7} style={style}>
      <Text variant="labelMedium" color={Colors.primary} uppercase>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    height: Metrics.verticalScale(52),
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  disabled: {
    opacity: 0.5,
  },
  secondary: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  destructiveText: {
    textAlign: 'center',
    paddingVertical: Spacing.xs,
  },
});
