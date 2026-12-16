import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { formatAscent, formatDate, formatKm } from '@/components/format';
import { Screen } from '@/components/Screen';
import { colors, fontSize, radius, spacing } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import { deleteRace, listRaces, type RaceSummary } from '@/data/races';

// „Моите състезания“: списък, ново състезание и изтриване (точка 1.3).
export default function MyRaces() {
  const [races, setRaces] = useState<RaceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setRaces(await listRaces());
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  // Списъкът се зарежда всеки път, когато екранът се покаже,
  // например след връщане от „Ново състезание“.
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  function confirmDelete(race: RaceSummary) {
    Alert.alert(
      'Изтриване',
      `Да изтрия ли „${race.name}“? Ще се изтрият и пунктовете, участниците и отчитанията.`,
      [
        { text: 'Откажи', style: 'cancel' },
        {
          text: 'Изтрий',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRace(race.id);
              await load();
            } catch (e) {
              setError(toBgMessage(e));
            }
          },
        },
      ],
    );
  }

  return (
    <Screen>
      <ErrorBanner message={error} />
      <Button title="Ново състезание" onPress={() => router.push('/new-race')} />
      <FlatList
        data={races}
        keyExtractor={(race) => race.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          loading ? undefined : <Text style={styles.empty}>Още нямаш състезания.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable
              style={styles.info}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/race/[id]', params: { id: item.id } })}
            >
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.details}>
                {formatDate(item.raceDate)} · {formatKm(item.distanceM)} ·{' '}
                {formatAscent(item.ascentM)}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Изтрий ${item.name}`}
              hitSlop={spacing.sm}
              onPress={() => confirmDelete(item)}
            >
              <Text style={styles.delete}>Изтрий</Text>
            </Pressable>
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  empty: {
    fontSize: fontSize.large,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    backgroundColor: colors.surface,
  },
  info: { flex: 1, gap: spacing.xs },
  name: { fontSize: fontSize.large, fontWeight: '600', color: colors.text },
  details: { fontSize: fontSize.body, color: colors.textMuted },
  delete: { fontSize: fontSize.body, fontWeight: '600', color: colors.danger },
});
