import { Stack } from 'expo-router';

// Групата на доброволеца. Отваря се и без сесия, защото анонимният вход
// става на екрана „Вход в пункт“ (точка 2.2).
// Точка 2.1 добавя: ако в локалната база има запазен пункт, първият екран
// е отчитането (checkin), за да работи и без интернет.
export default function VolunteerLayout() {
  return (
    <Stack>
      <Stack.Screen name="join" options={{ title: 'Вход в пункт' }} />
    </Stack>
  );
}
