import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, fontSize } from '@/components/theme';
import { signOut } from '@/data/auth';
import { toBgMessage } from '@/data/errors';
import { joinWithCode } from '@/data/volunteer';

// „Вход в пункт“: доброволецът въвежда кода, който е получил от организатора.
export default function Join() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onJoin() {
    setError(null);
    const valid = /^\d{6}$/.test(code);
    setCodeError(valid ? null : 'Кодът е от 6 цифри.');
    if (!valid) return;

    setBusy(true);
    try {
      await joinWithCode(code);
      router.replace('/checkin');
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Анонимната сесия скрива екрана за вход с имейл, затова първо излизаме от нея.
  async function onOrganizer() {
    setError(null);
    try {
      await signOut();
      router.dismissTo('/sign-in');
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  return (
    <Screen scroll centered>
      <ErrorBanner message={error} />
      <TextField
        label="Код на пункта"
        keyboardType="number-pad"
        maxLength={6}
        value={code}
        onChangeText={setCode}
        error={codeError}
        style={styles.code}
      />
      <Button title="Влез" onPress={onJoin} loading={busy} />
      <Text
        style={styles.link}
        accessibilityRole="link"
        onPress={busy ? undefined : () => void onOrganizer()}
      >
        Организатор? Влез с имейл
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  code: { fontSize: fontSize.title, textAlign: 'center', letterSpacing: 6 },
  link: {
    fontSize: fontSize.large,
    textAlign: 'center',
    color: colors.primary,
    paddingVertical: 12,
  },
});
