import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, fontSize } from '@/components/theme';
import { signIn } from '@/data/auth';
import { toBgMessage } from '@/data/errors';

// Временен вход от точка 0.5, за да се провери пренасочването по роля.
// Точка 1.1 го заменя с пълния екран: табове, регистрация и проверки на полетата.
export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSignIn() {
    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      // Пренасочването го прави app/_layout.tsx, щом сесията се появи.
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll centered>
      <Text style={styles.title}>TrailGuard</Text>
      <ErrorBanner message={error} />
      <TextField
        label="Имейл"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextField
        label="Парола"
        autoComplete="password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button title="Вход" onPress={onSignIn} loading={busy} />
      <Link href="/join" style={styles.link}>
        Доброволец? Влез с код на пункт
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.title,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.text,
  },
  link: {
    fontSize: fontSize.large,
    textAlign: 'center',
    color: colors.primary,
    paddingVertical: 12,
  },
});
