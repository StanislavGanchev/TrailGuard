import { Stack } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSize, spacing } from '@/components/theme';
import { signOut } from '@/data/auth';

// Групата на организатора. Видима е само при вход с имейл (виж app/_layout.tsx).
export default function OrganizerLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.primary }}>
      <Stack.Screen
        name="index"
        options={{ title: 'Моите състезания', headerRight: SignOutButton }}
      />
      <Stack.Screen name="new-race" options={{ title: 'Ново състезание' }} />
      <Stack.Screen name="race/[id]/index" options={{ title: 'Състезание' }} />
      <Stack.Screen name="race/[id]/participants" options={{ title: 'Участници' }} />
    </Stack>
  );
}

// След изход app/_layout.tsx сам връща към входа.
function SignOutButton() {
  return (
    <Pressable
      onPress={() => void signOut()}
      accessibilityRole="button"
      hitSlop={spacing.sm}
      style={styles.button}
    >
      <Text style={styles.text}>Изход</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  text: { fontSize: fontSize.body, color: colors.primary, fontWeight: '600' },
});
