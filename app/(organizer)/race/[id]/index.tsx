import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { ErrorBanner } from '@/components/ErrorBanner';
import { formatAscent, formatDate, formatKm } from '@/components/format';
import { Screen } from '@/components/Screen';
import { colors, fontSize } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import { getRace, type Race } from '@/data/races';

// Екранът на състезанието. Засега само данните; картата идва в точка 1.4.
export default function RaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [race, setRace] = useState<Race | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRace(id)
      .then(setRace)
      .catch((e: unknown) => setError(toBgMessage(e)));
  }, [id]);

  return (
    <Screen>
      <Stack.Screen options={{ title: race?.name ?? 'Състезание' }} />
      <ErrorBanner message={error} />
      {race ? (
        <Text style={styles.details}>
          {formatDate(race.raceDate)} · {formatKm(race.distanceM)} · {formatAscent(race.ascentM)}
        </Text>
      ) : error ? null : (
        <ActivityIndicator color={colors.primary} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  details: { fontSize: fontSize.large, color: colors.text },
});
