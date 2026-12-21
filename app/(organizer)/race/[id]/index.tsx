import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { ErrorBanner } from '@/components/ErrorBanner';
import { formatAscent, formatDate, formatKm } from '@/components/format';
import { RaceMap } from '@/components/RaceMap';
import { colors, fontSize, spacing } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import { getRace, type Race } from '@/data/races';

// Екранът на състезанието: данни отгоре и картата с трасето (точка 1.4).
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
    <View style={styles.container}>
      <Stack.Screen options={{ title: race?.name ?? 'Състезание' }} />
      <View style={styles.header}>
        <ErrorBanner message={error} />
        {race ? (
          <Text style={styles.details}>
            {formatDate(race.raceDate)} · {formatKm(race.distanceM)} · {formatAscent(race.ascentM)}
          </Text>
        ) : null}
      </View>
      {race ? (
        <RaceMap route={race.route} markers={[]} />
      ) : error ? null : (
        <ActivityIndicator color={colors.primary} style={styles.loading} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: spacing.md, gap: spacing.sm },
  details: { fontSize: fontSize.large, color: colors.text },
  loading: { marginTop: spacing.xl },
});
