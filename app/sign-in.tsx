import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, fontSize, radius, spacing, touchHeight } from '@/components/theme';
import { signIn, signUp } from '@/data/auth';
import { toBgMessage } from '@/data/errors';

type Mode = 'signIn' | 'signUp';

// Грешките под всяко поле. null значи, че полето е наред.
type FieldErrors = {
  fullName: string | null;
  email: string | null;
  password: string | null;
};

// Проверките преди изпращане (точка 1.1). Името се проверява само при регистрация.
function validate(mode: Mode, fullName: string, email: string, password: string): FieldErrors {
  return {
    fullName:
      mode === 'signUp' && fullName.trim().length < 2 ? 'Името трябва да е поне 2 знака.' : null,
    email: email.includes('@') ? null : 'Въведи валиден имейл.',
    password: password.length >= 6 ? null : 'Паролата трябва да е поне 6 знака.',
  };
}

// Един екран с два режима: „Вход“ и „Регистрация“.
export default function SignIn() {
  const [mode, setMode] = useState<Mode>('signIn');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  function switchMode(next: Mode) {
    setMode(next);
    setFieldErrors(null);
    setError(null);
    setInfo(null);
  }

  async function onSubmit() {
    setError(null);
    setInfo(null);
    const errors = validate(mode, fullName, email, password);
    setFieldErrors(errors);
    if (errors.fullName || errors.email || errors.password) return;

    setBusy(true);
    try {
      if (mode === 'signIn') {
        await signIn(email, password);
      } else {
        const signedIn = await signUp(email, password, fullName);
        if (!signedIn) setInfo('Профилът е създаден. Потвърди имейла си и влез.');
      }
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

      <View style={styles.tabs} accessibilityRole="tablist">
        <Tab title="Вход" active={mode === 'signIn'} onPress={() => switchMode('signIn')} />
        <Tab title="Регистрация" active={mode === 'signUp'} onPress={() => switchMode('signUp')} />
      </View>

      <ErrorBanner message={error} />
      {info ? <Text style={styles.info}>{info}</Text> : null}

      {mode === 'signUp' ? (
        <TextField
          label="Име и фамилия"
          autoComplete="name"
          value={fullName}
          onChangeText={setFullName}
          error={fieldErrors?.fullName}
        />
      ) : null}
      <TextField
        label="Имейл"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        error={fieldErrors?.email}
      />
      <TextField
        label="Парола"
        autoComplete={mode === 'signUp' ? 'new-password' : 'password'}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        error={fieldErrors?.password}
      />
      <Button
        title={mode === 'signIn' ? 'Вход' : 'Регистрация'}
        onPress={onSubmit}
        loading={busy}
      />
      <Link href="/join" style={styles.link}>
        Доброволец? Влез с код на пункт
      </Link>
    </Screen>
  );
}

// Едно от двете копчета на превключвателя. Избраното е тъмнозелено, другото бежово.
function Tab({ title, active, onPress }: { title: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.tab, active ? styles.tabActive : styles.tabInactive]}
    >
      <Text style={[styles.tabText, { color: active ? colors.onPrimary : colors.onSecondary }]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: fontSize.title,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.text,
  },
  tabs: { flexDirection: 'row', gap: spacing.sm },
  tab: {
    flex: 1,
    minHeight: touchHeight,
    borderRadius: radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: colors.primary },
  tabInactive: { backgroundColor: colors.secondary },
  tabText: { fontSize: fontSize.large, fontWeight: '600' },
  info: { fontSize: fontSize.body, color: colors.primary, fontWeight: '600' },
  link: {
    fontSize: fontSize.large,
    textAlign: 'center',
    color: colors.primary,
    paddingVertical: 12,
  },
});
