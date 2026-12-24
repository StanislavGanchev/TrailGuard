import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { colors, fontSize, radius, spacing } from '@/components/theme';
import { toBgMessage } from '@/data/errors';
import {
  addParticipant,
  deleteParticipant,
  listParticipants,
  updateParticipant,
  type Participant,
} from '@/data/participants';

type FieldErrors = { bib: string | null; fullName: string | null };

// Участниците: списък по номер и форма за добавяне и редакция (точка 1.6).
export default function Participants() {
  const { id: raceId } = useLocalSearchParams<{ id: string }>();
  const [participants, setParticipants] = useState<Participant[]>([]);
  // Участникът, който се редактира; null значи, че формата добавя нов.
  const [editing, setEditing] = useState<Participant | null>(null);
  const [bib, setBib] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setParticipants(await listParticipants(raceId));
  }, [raceId]);

  useEffect(() => {
    listParticipants(raceId)
      .then(setParticipants)
      .catch((e: unknown) => setError(toBgMessage(e)));
  }, [raceId]);

  function clearForm() {
    setEditing(null);
    setBib('');
    setFullName('');
    setPhone('');
    setFieldErrors(null);
  }

  function startEdit(p: Participant) {
    setEditing(p);
    setBib(String(p.bib));
    setFullName(p.fullName);
    setPhone(p.emergencyPhone ?? '');
    setFieldErrors(null);
    setError(null);
  }

  async function onSave() {
    const bibNumber = Number(bib);
    const errors: FieldErrors = {
      bib: Number.isInteger(bibNumber) && bibNumber > 0 ? null : 'Номерът е цяло число над 0.',
      fullName: fullName.trim().length >= 2 ? null : 'Името трябва да е поне 2 знака.',
    };
    setFieldErrors(errors);
    if (errors.bib || errors.fullName) return;

    setBusy(true);
    setError(null);
    try {
      const input = { bib: bibNumber, fullName, emergencyPhone: phone };
      if (editing) {
        await updateParticipant(editing.id, input);
      } else {
        await addParticipant(raceId, input);
      }
      clearForm();
      await load();
    } catch (e) {
      setError(toBgMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete(p: Participant) {
    Alert.alert('Изтриване', `Да изтрия ли №${p.bib} ${p.fullName}?`, [
      { text: 'Откажи', style: 'cancel' },
      {
        text: 'Изтрий',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteParticipant(p.id);
            if (editing?.id === p.id) clearForm();
            await load();
          } catch (e) {
            setError(toBgMessage(e));
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <ErrorBanner message={error} />
      <View style={styles.form}>
        <View style={styles.formRow}>
          <View style={styles.bib}>
            <TextField
              label="Номер"
              keyboardType="number-pad"
              value={bib}
              onChangeText={setBib}
              error={fieldErrors?.bib}
            />
          </View>
          <View style={styles.name}>
            <TextField
              label="Име и фамилия"
              value={fullName}
              onChangeText={setFullName}
              error={fieldErrors?.fullName}
            />
          </View>
        </View>
        <TextField
          label="Телефон за спешни случаи"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />
        <View style={styles.formRow}>
          <View style={styles.grow}>
            <Button title={editing ? 'Запази' : 'Добави'} onPress={onSave} loading={busy} />
          </View>
          {editing ? (
            <View style={styles.grow}>
              <Button title="Откажи" variant="secondary" onPress={clearForm} />
            </View>
          ) : null}
        </View>
      </View>

      <Text style={styles.count}>Участници: {participants.length}</Text>
      <FlatList
        data={participants}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.row, editing?.id === item.id && styles.rowEditing]}>
            <Pressable
              style={styles.grow}
              accessibilityRole="button"
              onPress={() => startEdit(item)}
            >
              <Text style={styles.rowTitle}>
                №{item.bib} {item.fullName}
              </Text>
              {item.emergencyPhone ? (
                <Text style={styles.rowPhone}>{item.emergencyPhone}</Text>
              ) : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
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
  form: { gap: spacing.sm },
  formRow: { flexDirection: 'row', gap: spacing.sm },
  bib: { width: 110 },
  name: { flex: 1 },
  grow: { flex: 1 },
  count: { fontSize: fontSize.body, color: colors.textMuted },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius,
    backgroundColor: colors.surface,
  },
  rowEditing: { borderWidth: 2, borderColor: colors.primary },
  rowTitle: { fontSize: fontSize.large, fontWeight: '600', color: colors.text },
  rowPhone: { fontSize: fontSize.body, color: colors.textMuted },
  delete: { fontSize: fontSize.body, fontWeight: '600', color: colors.danger },
});
