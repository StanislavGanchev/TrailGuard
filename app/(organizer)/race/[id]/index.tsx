import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { formatAscent, formatDate, formatKm } from '@/components/format';
import { RaceMap } from '@/components/RaceMap';
import { TextField } from '@/components/TextField';
import { colors, fontSize, radius, spacing } from '@/components/theme';
import {
  addCheckpoint,
  deleteCheckpoint,
  listCheckpoints,
  renameCheckpoint,
  type Checkpoint,
} from '@/data/checkpoints';
import { toBgMessage } from '@/data/errors';
import { getRace, type Race } from '@/data/races';
import { nearestPointAfter } from '@/gpx/nearest';

// Екранът на състезанието: картата с трасето (1.4) и пунктовете върху него (1.5).
export default function RaceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [race, setRace] = useState<Race | null>(null);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  // true, докато организаторът избира място за нов пункт на картата.
  const [adding, setAdding] = useState(false);
  // Пунктът, чието име се сменя в момента, и новото име.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCheckpoints = useCallback(async () => {
    setCheckpoints(await listCheckpoints(id));
  }, [id]);

  useEffect(() => {
    Promise.all([getRace(id), listCheckpoints(id)])
      .then(([r, cps]) => {
        setRace(r);
        setCheckpoints(cps);
      })
      .catch((e: unknown) => setError(toBgMessage(e)));
  }, [id]);

  // Пунктовете са подредени по order_index, затова последният е в края на списъка.
  const last = checkpoints[checkpoints.length - 1];
  const hasFinish = last?.isFinish ?? false;
  const nextIndex = (last?.orderIndex ?? 0) + 1;

  // Обвивка за всяко действие с базата: бутоните са неактивни, грешката отива в лентата.
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await loadCheckpoints();
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function onMapPress(place: { lat: number; lng: number }) {
    if (!adding || !race) return;
    // Търси се само след последния пункт (виж src/gpx/nearest.ts).
    const point = nearestPointAfter(race.route, place, last?.distanceM ?? 0);
    if (!point) {
      setError('Докосни по-близо до трасето.');
      return;
    }
    setAdding(false);
    void run(async () => {
      await addCheckpoint({
        raceId: id,
        name: `П${nextIndex}`,
        orderIndex: nextIndex,
        distanceM: point.dist,
        lat: point.lat,
        lng: point.lng,
        isFinish: false,
      });
    });
  }

  function onAddFinish() {
    if (!race) return;
    const end = race.route[race.route.length - 1];
    void run(async () => {
      await addCheckpoint({
        raceId: id,
        name: 'Финал',
        orderIndex: nextIndex,
        distanceM: end.dist,
        lat: end.lat,
        lng: end.lng,
        isFinish: true,
      });
    });
  }

  function startRename(cp: Checkpoint) {
    setEditingId(cp.id);
    setEditName(cp.name);
  }

  function saveRename() {
    if (!editingId || editName.trim().length === 0) return;
    const cpId = editingId;
    setEditingId(null);
    void run(() => renameCheckpoint(cpId, editName));
  }

  function confirmDelete(cp: Checkpoint) {
    Alert.alert('Изтриване', `Да изтрия ли пункт „${cp.name}“?`, [
      { text: 'Откажи', style: 'cancel' },
      {
        text: 'Изтрий',
        style: 'destructive',
        onPress: () => void run(() => deleteCheckpoint(cp.id)),
      },
    ]);
  }

  // Отваря менюто на телефона за споделяне (Viber, SMS …) с кода на пункта (1.7).
  async function shareCode(cp: Checkpoint) {
    if (!race) return;
    try {
      await Share.share({
        message: `TrailGuard, пункт ${cp.name} на ${race.name}: код ${cp.joinCode}`,
      });
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  if (!race) {
    return (
      <View style={styles.container}>
        <ErrorBanner message={error} />
        {error ? null : <ActivityIndicator color={colors.primary} style={styles.loading} />}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: race.name }} />
      <Text style={styles.details}>
        {formatDate(race.raceDate)} · {formatKm(race.distanceM)} · {formatAscent(race.ascentM)}
      </Text>
      <View style={styles.top}>
        <Button
          title="Участници"
          variant="secondary"
          onPress={() => router.push({ pathname: '/race/[id]/participants', params: { id } })}
        />
      </View>

      <View style={styles.map}>
        <RaceMap route={race.route} markers={checkpoints} onPress={onMapPress} />
        {adding ? <Text style={styles.hint}>Докосни картата близо до трасето</Text> : null}
      </View>

      <View style={styles.panel}>
        <ErrorBanner message={error} />
        {hasFinish ? null : (
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                title={adding ? 'Откажи' : 'Добави пункт'}
                variant={adding ? 'secondary' : 'primary'}
                onPress={() => {
                  setError(null);
                  setAdding(!adding);
                }}
                disabled={busy}
              />
            </View>
            <View style={styles.action}>
              <Button
                title="Добави финал"
                variant="secondary"
                onPress={onAddFinish}
                disabled={busy || adding}
              />
            </View>
          </View>
        )}

        <FlatList
          data={checkpoints}
          keyExtractor={(cp) => cp.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Още няма пунктове.</Text>}
          renderItem={({ item }) =>
            item.id === editingId ? (
              <View style={styles.row}>
                <View style={styles.info}>
                  <TextField
                    label="Ново име"
                    value={editName}
                    onChangeText={setEditName}
                    autoFocus
                  />
                </View>
                <Pressable accessibilityRole="button" hitSlop={spacing.sm} onPress={saveRename}>
                  <Text style={styles.link}>Запази</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.info}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.km}>{formatKm(item.distanceM)}</Text>
                  </View>
                  <Text style={styles.code} accessibilityLabel={`Код ${item.joinCode}`}>
                    {item.joinCode}
                  </Text>
                </View>
                <View style={styles.cardActions}>
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={spacing.sm}
                    onPress={() => void shareCode(item)}
                  >
                    <Text style={styles.link}>Сподели</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={spacing.sm}
                    onPress={() => startRename(item)}
                  >
                    <Text style={styles.link}>Преименувай</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    hitSlop={spacing.sm}
                    onPress={() => confirmDelete(item)}
                  >
                    <Text style={styles.delete}>Изтрий</Text>
                  </Pressable>
                </View>
              </View>
            )
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loading: { marginTop: spacing.xl },
  details: { fontSize: fontSize.large, color: colors.text, padding: spacing.md },
  top: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  map: { flex: 1 },
  hint: {
    position: 'absolute',
    top: spacing.sm,
    alignSelf: 'center',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontSize: fontSize.body,
    fontWeight: '600',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius,
  },
  panel: { flex: 1, padding: spacing.md, gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
  list: { gap: spacing.sm },
  empty: { fontSize: fontSize.body, color: colors.textMuted, textAlign: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    backgroundColor: colors.surface,
  },
  info: { flex: 1 },
  name: { fontSize: fontSize.large, fontWeight: '600', color: colors.text },
  km: { fontSize: fontSize.body, color: colors.textMuted },
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius,
    backgroundColor: colors.surface,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  cardActions: { flexDirection: 'row', gap: spacing.lg },
  // Кодът е с едър шрифт и разредени цифри, за да се диктува лесно (1.7).
  code: { fontSize: fontSize.title, fontWeight: '700', color: colors.primary, letterSpacing: 2 },
  link: { fontSize: fontSize.body, fontWeight: '600', color: colors.primary },
  delete: { fontSize: fontSize.body, fontWeight: '600', color: colors.danger },
});
