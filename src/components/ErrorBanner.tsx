import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from './theme';

type Props = {
  // Текстът идва от toBgMessage. Без текст лентата не се показва.
  message?: string | null;
};

export function ErrorBanner({ message }: Props) {
  if (!message) return null;

  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.danger,
    borderRadius: radius,
    padding: spacing.md,
  },
  text: { color: colors.onDanger, fontSize: fontSize.body, fontWeight: '600' },
});
