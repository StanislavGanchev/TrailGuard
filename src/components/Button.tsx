import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, radius, spacing, touchHeight } from './theme';

type Variant = 'primary' | 'secondary' | 'danger';

type Props = {
  title: string;
  onPress: () => void;
  // primary: основното действие на екрана; secondary: второстепенно; danger: изтриване, отказ.
  variant?: Variant;
  // По време на заявка бутонът е неактивен и показва индикатор, за да няма двойно натискане.
  loading?: boolean;
  disabled?: boolean;
};

const variants: Record<Variant, { background: string; text: string }> = {
  primary: { background: colors.primary, text: colors.onPrimary },
  secondary: { background: colors.secondary, text: colors.onSecondary },
  danger: { background: colors.danger, text: colors.onDanger },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: Props) {
  const inactive = disabled || loading;
  const palette = inactive
    ? { background: colors.disabled, text: colors.onDisabled }
    : variants[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.background },
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchHeight,
    borderRadius: radius,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  title: { fontSize: fontSize.large, fontWeight: '600' },
});
