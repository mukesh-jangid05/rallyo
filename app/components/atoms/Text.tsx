import React from 'react';
import {
  Text as RNText,
  TextProps,
  TextStyle,
  StyleSheet,
} from 'react-native';
import { Typography, TypographyVariant } from '../../theme/typography';
import { Colors } from '../../theme/colors';

interface ThemedTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  uppercase?: boolean;
}

export const Text = ({
  variant = 'bodyLarge',
  color,
  uppercase,
  style,
  ...props
}: ThemedTextProps) => {
  const textStyle: TextStyle = {
    ...Typography[variant],
    color: color ?? Colors.onSurface,
    ...(uppercase ? { textTransform: 'uppercase' } : {}),
  };
  return <RNText style={[textStyle, style]} {...props} />;
};
