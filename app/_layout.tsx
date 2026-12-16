import { SplashScreen, Stack } from 'expo-router';
import { useEffect } from 'react';

import { useSession } from '@/data/auth';

// Началният екран (splash) стои, докато сесията се прочете от паметта.
// Така потребителят не вижда за миг входа, преди да бъде пренасочен.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { session, isAnonymous, loading } = useSession();

  useEffect(() => {
    if (!loading) SplashScreen.hide();
  }, [loading]);

  const isOrganizer = session !== null && !isAnonymous;
  // Къде е „у дома“ за текущата роля.
  const home = session === null ? '/sign-in' : isOrganizer ? '/' : '/join';

  // Пренасочването по роля: всяка група е видима само при своето условие (guard).
  // Ако потребителят е на екран, чието условие стане false (вход, изход),
  // Expo Router го води към redirectTo, тоест към началото за новата роля.
  // - без сесия: входът, а оттам доброволецът може да отвори „Вход в пункт“;
  // - организатор: само неговата група;
  // - анонимна сесия (доброволец): само групата на доброволеца.
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={session === null} redirectTo={home}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={isOrganizer} redirectTo={home}>
        <Stack.Screen name="(organizer)" />
      </Stack.Protected>
      <Stack.Protected guard={!isOrganizer} redirectTo={home}>
        <Stack.Screen name="(volunteer)" />
      </Stack.Protected>
    </Stack>
  );
}
