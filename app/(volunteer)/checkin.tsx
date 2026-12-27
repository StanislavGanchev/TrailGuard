import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { formatTime } from '@/components/format';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, fontSize, radius, spacing, touchHeight } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import {
  countPending,
  deletePassage,
  findParticipant,
  getCheckpoint,
  listRecent,
  type LocalCheckpoint,
  type LocalParticipant,
  type PassageKind,
  type RecentPassage,
} from '@/data/local';
import { leaveCheckpoint } from '@/data/volunteer';
import { recordPassage } from '@/sync/record';

const KIND_LABEL = { pass: 'Мина', dnf: 'Отпадна' } as const;
const STATUS_LABEL = {
  pending: 'чака',
  sent: 'изпратен',
  duplicate: 'вече отчетен от друг',
} as const;

// Основният екран на доброволеца. Чете и пише само в телефона, затова работи без интернет.
export default function Checkin() {
  const router = useRouter();
  const [checkpoint, setCheckpoint] = useState<LocalCheckpoint | null>(null);
  const [recent, setRecent] = useState<RecentPassage[]>([]);
  const [bib, setBib] = useState('');
  const [found, setFound] = useState<LocalParticipant | null>(null);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getCheckpoint(), listRecent(10)])
      .then(([cp, rows]) => {
        setCheckpoint(cp);
        setRecent(rows);
      })
      .catch((e) => setError(toBgMessage(e)));
  }, []);

  function clearMessages() {
    setInfo(null);
    setError(null);
  }

  async function onChangeBib(text: string) {
    setBib(text);
    clearMessages();
    try {
      setFound(await findParticipant(Number(text)));
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  async function record(kind: PassageKind, allowUnknown = false) {
    clearMessages();
    setBusy(true);
    try {
      const outcome = await recordPassage(Number(bib), kind, allowUnknown);
      switch (outcome.result) {
        case 'invalid':
          setError('Въведи номера на бегача.');
          break;
        case 'duplicate':
          setError(`Вече е отчетен в ${formatTime(outcome.recordedAt)}.`);
          break;
        case 'unknown':
          Alert.alert('Непознат номер', `Номер ${bib} не е в списъка. Запиши все пак?`, [
            { text: 'Откажи', style: 'cancel' },
            { text: 'Запиши', onPress: () => void record(kind, true) },
          ]);
          break;
        case 'saved':
          setInfo(`Записано: №${bib}, ${KIND_LABEL[kind]}`);
          setBib('');
          setRecent(await listRecent(10));
          break;
      }
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function onUndo(id: string) {
    clearMessages();
    try {
      const deleted = await deletePassage(id);
      if (!deleted) setError('Записът вече е изпратен и не може да се отмени.');
      setRecent(await listRecent(10));
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  async function leave() {
    try {
      await leaveCheckpoint();
      router.replace('/join');
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  // Пита само ако има неизпратени записи.
  async function onLeave() {
    clearMessages();
    try {
      const pending = await countPending();
      if (pending === 0) {
        await leave();
        return;
      }
      Alert.alert('Излизане от пункта', `Има ${pending} неизпратени записа. Сигурен ли си?`, [
        { text: 'Откажи', style: 'cancel' },
        { text: 'Излез', style: 'destructive', onPress: () => void leave() },
      ]);
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  // Отваря набирането на телефона с готов номер. Обаждането го пуска самият доброволец.
  async function onCall(phone: string) {
    clearMessages();
    try {
      await Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  // Бегачът се показва само ако е за номера, който е в полето в момента.
  const runner = found && found.bib === Number(bib) ? found : null;
  const phone = runner?.emergencyPhone;

  return (
    <Screen scroll>
      <View>
        <Text style={styles.name}>{checkpoint?.name}</Text>
        <Text style={styles.race}>{checkpoint?.raceName}</Text>
      </View>

      <TextField
        label="Номер на бегача"
        keyboardType="number-pad"
        maxLength={9}
        value={bib}
        onChangeText={(text) => void onChangeBib(text)}
        style={styles.bib}
      />
      <View>
        <Text style={styles.runner}>{runner?.fullName}</Text>
        {phone ? (
          <Text style={styles.phone} accessibilityRole="link" onPress={() => void onCall(phone)}>
            При инцидент: {phone}
          </Text>
        ) : null}
      </View>

      <ErrorBanner message={error} />
      {info ? (
        <Text style={styles.info} accessibilityLiveRegion="polite">
          {info}
        </Text>
      ) : null}

      <Button title="Мина" onPress={() => void record('pass')} loading={busy} />
      <Button
        title="Отпадна (DNF)"
        variant="danger"
        onPress={() => void record('dnf')}
        disabled={busy}
      />

      <Text style={styles.heading}>Последни отчитания</Text>
      {recent.length === 0 ? <Text style={styles.muted}>Още няма отчитания.</Text> : null}
      {recent.map((p, index) => (
        <View key={p.id} style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>
              №{p.bib} {p.fullName ?? 'не е в списъка'}
            </Text>
            <Text style={styles.muted}>
              {KIND_LABEL[p.kind]} в {formatTime(p.recordedAt)} · {STATUS_LABEL[p.status]}
            </Text>
          </View>
          {index === 0 && p.status === 'pending' ? (
            <Pressable
              onPress={() => void onUndo(p.id)}
              accessibilityRole="button"
              style={styles.undo}
            >
              <Text style={styles.undoText}>Отмени</Text>
            </Pressable>
          ) : null}
        </View>
      ))}

      <Button title="Излез от пункта" variant="secondary" onPress={() => void onLeave()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
  race: { fontSize: fontSize.body, color: colors.textMuted },
  bib: { fontSize: fontSize.bib, fontWeight: '700', textAlign: 'center', minHeight: 72 },
  // Редът заема място и когато е празен, за да не мърдат бутоните.
  runner: { fontSize: fontSize.large, minHeight: 28, textAlign: 'center', color: colors.text },
  phone: {
    fontSize: fontSize.large,
    textAlign: 'center',
    color: colors.primary,
    textDecorationLine: 'underline',
    paddingVertical: 12,
  },
  info: { fontSize: fontSize.large, fontWeight: '600', color: colors.primary },
  heading: { fontSize: fontSize.large, fontWeight: '700', color: colors.text },
  muted: { fontSize: fontSize.body, color: colors.textMuted },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius,
    backgroundColor: colors.surface,
  },
  rowText: { flex: 1 },
  rowTitle: { fontSize: fontSize.large, fontWeight: '600', color: colors.text },
  undo: { minHeight: touchHeight, justifyContent: 'center', paddingHorizontal: spacing.sm },
  undoText: { fontSize: fontSize.body, fontWeight: '600', color: colors.danger },
});
