import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Screen } from '@/components/Screen';
import { colors, fontSize } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import { countPending, getCheckpoint, type LocalCheckpoint } from '@/data/local';
import { leaveCheckpoint } from '@/data/volunteer';

// Отчитане в пункта. Засега показва само къде е доброволецът;
// полето за номер и бутоните „Мина“ и „Отпадна“ идват в точка 2.3.
export default function Checkin() {
  const router = useRouter();
  const [checkpoint, setCheckpoint] = useState<LocalCheckpoint | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCheckpoint()
      .then(setCheckpoint)
      .catch((e) => setError(toBgMessage(e)));
  }, []);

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
    setError(null);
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

  return (
    <Screen>
      <ErrorBanner message={error} />
      <Text style={styles.name}>{checkpoint?.name}</Text>
      <Text style={styles.race}>{checkpoint?.raceName}</Text>
      <Button title="Излез от пункта" variant="secondary" onPress={() => void onLeave()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { fontSize: fontSize.title, fontWeight: '700', color: colors.text },
  race: { fontSize: fontSize.large, color: colors.textMuted },
});
