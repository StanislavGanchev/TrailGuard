import { Stack } from 'expo-router';

import { colors } from '@/components/theme';

// Групата на доброволеца. Отваря се и без сесия, защото анонимният вход
// става на екрана „Вход в пункт“. Ако в телефона има запазен пункт,
// app/_layout.tsx отваря направо отчитането, дори без интернет.
export default function VolunteerLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: colors.primary }}>
      <Stack.Screen name="join" options={{ title: 'Вход в пункт' }} />
      <Stack.Screen name="checkin" options={{ title: 'Отчитане' }} />
    </Stack>
  );
}
