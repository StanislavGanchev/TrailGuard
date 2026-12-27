import { randomUUID } from 'expo-crypto';

import {
  addPassage,
  findParticipant,
  findPassage,
  getCheckpoint,
  type LocalParticipant,
  type Passage,
  type PassageKind,
} from '@/data/local';

// Какво да стане с въведения номер:
// ok: може да се запише; invalid: не е номер;
// duplicate: вече е отчетен тук със същия вид; unknown: няма го в списъка.
export type EntryCheck =
  | { result: 'ok' }
  | { result: 'invalid' }
  | { result: 'duplicate'; recordedAt: string }
  | { result: 'unknown' };

export type RecordResult = EntryCheck | { result: 'saved' };

// Чистата проверка, без база и без екран. Повторението е преди непознатия номер,
// за да не пита за запис, който вече го има.
export function validateEntry(
  bib: number,
  participant: LocalParticipant | null,
  existing: Passage | null,
): EntryCheck {
  if (!Number.isInteger(bib) || bib <= 0) return { result: 'invalid' };
  if (existing) return { result: 'duplicate', recordedAt: existing.recordedAt };
  if (!participant) return { result: 'unknown' };
  return { result: 'ok' };
}

// Записва отчитане в телефона. Връща 'saved' чак когато записът е на диска.
// allowUnknown е true, когато доброволецът е потвърдил номер извън списъка.
export async function recordPassage(
  bib: number,
  kind: PassageKind,
  allowUnknown = false,
): Promise<RecordResult> {
  // Часът се взима веднага, преди търсенето в базата.
  const recordedAt = new Date().toISOString();

  const check = validateEntry(bib, await findParticipant(bib), await findPassage(bib, kind));
  const canSave = check.result === 'ok' || (check.result === 'unknown' && allowUnknown);
  if (!canSave) return check;

  const checkpoint = await getCheckpoint();
  if (!checkpoint) throw new Error('няма запазен пункт');

  await addPassage({ id: randomUUID(), checkpointId: checkpoint.id, bib, kind, recordedAt });
  return { result: 'saved' };
}
