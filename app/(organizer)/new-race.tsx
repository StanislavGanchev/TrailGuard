import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { formatAscent, formatKm, todayIso } from '@/components/format';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, fontSize } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import { createRace } from '@/data/races';
import { parseGpx } from '@/gpx/parse';
import type { ParsedRoute } from '@/gpx/types';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// Ново състезание от GPX файл (точка 1.3).
export default function NewRace() {
  const [name, setName] = useState('');
  const [raceDate, setRaceDate] = useState(todayIso());
  const [route, setRoute] = useState<ParsedRoute | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pickGpx() {
    setError(null);
    // Тип */*, защото много телефони не познават разширението .gpx.
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;

    const asset = result.assets[0];
    try {
      const parsed = parseGpx(await new File(asset.uri).text());
      if (!parsed) {
        setRoute(null);
        setFileName(null);
        setError('Файлът не е валиден GPX или няма точки.');
        return;
      }
      setRoute(parsed);
      setFileName(asset.name);
    } catch (e) {
      setError(toBgMessage(e));
    }
  }

  async function onCreate() {
    const nameErr = name.trim().length < 3 ? 'Името трябва да е поне 3 знака.' : null;
    const dateErr = DATE_FORMAT.test(raceDate) ? null : 'Датата е във формат ГГГГ-ММ-ДД.';
    setNameError(nameErr);
    setDateError(dateErr);
    if (nameErr || dateErr || !route) return;

    setBusy(true);
    setError(null);
    try {
      const id = await createRace({ name, raceDate, ...route });
      // replace: „Назад“ от състезанието води към списъка, а не обратно към формата.
      router.replace({ pathname: '/race/[id]', params: { id } });
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      <ErrorBanner message={error} />
      <TextField label="Име" value={name} onChangeText={setName} error={nameError} />
      <TextField
        label="Дата (ГГГГ-ММ-ДД)"
        keyboardType="numbers-and-punctuation"
        value={raceDate}
        onChangeText={setRaceDate}
        error={dateError}
      />
      <Button title="Избери GPX" variant="secondary" onPress={pickGpx} />
      {route ? (
        <Text style={styles.summary}>
          {fileName}
          {'\n'}
          {formatKm(route.distanceM)}, {formatAscent(route.ascentM)}
        </Text>
      ) : null}
      <Button title="Създай" onPress={onCreate} loading={busy} disabled={!route} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { fontSize: fontSize.large, color: colors.text, textAlign: 'center' },
});
