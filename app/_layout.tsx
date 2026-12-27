import { SplashScreen, Stack } from 'expo-router';
import { useEffect, useState } from 'react';

import { useSession } from '@/data/auth';
import { getCheckpoint } from '@/data/local';

// Началният екран (splash) стои, докато сесията и пунктът се прочетат от паметта.
// Така потребителят не вижда за миг входа, преди да бъде пренасочен.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { session, isAnonymous, loading } = useSession();

  // Има ли запазен пункт в телефона; null, докато още се чете.
  const [hasCheckpoint, setHasCheckpoint] = useState<boolean | null>(null);
  const userId = session?.user.id;

  // Чете се при старт и при всяка смяна на потребителя.
  useEffect(() => {
    getCheckpoint()
      .then((cp) => setHasCheckpoint(cp !== null))
      .catch(() => setHasCheckpoint(false));
  }, [userId]);

  const ready = !loading && hasCheckpoint !== null;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  const isOrganizer = session !== null && !isAnonymous;
  // Къде е „у дома“. Запазеният пункт е преди проверката за сесия: без интернет
  // изтеклата сесия не може да се поднови и е null, а доброволецът пак трябва да отчита.
  let home: '/' | '/checkin' | '/join' | '/sign-in' = '/sign-in';
  if (isOrganizer) home = '/';
  else if (hasCheckpoint) home = '/checkin';
  else if (session !== null) home = '/join';

  // Без това за миг би се отворил грешен екран, преди да знаем кой е потребителят.
  if (!ready) return null;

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
