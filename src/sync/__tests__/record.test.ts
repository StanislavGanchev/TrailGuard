import type { LocalParticipant, Passage } from '@/data/local';

import { validateEntry } from '../record';

const ivan: LocalParticipant = { bib: 12, fullName: 'Иван Петров', emergencyPhone: null };
const passage: Passage = {
  id: 'a',
  checkpointId: 'c',
  bib: 12,
  kind: 'pass',
  recordedAt: '2027-01-05T08:42:00.000Z',
  status: 'pending',
};

describe('validateEntry', () => {
  it('номер от списъка, който още не е отчетен', () => {
    expect(validateEntry(12, ivan, null)).toEqual({ result: 'ok' });
  });

  it('празно поле, нула и текст не са номер', () => {
    expect(validateEntry(Number(''), null, null)).toEqual({ result: 'invalid' });
    expect(validateEntry(0, null, null)).toEqual({ result: 'invalid' });
    expect(validateEntry(Number('1.5'), null, null)).toEqual({ result: 'invalid' });
    expect(validateEntry(Number('абв'), null, null)).toEqual({ result: 'invalid' });
  });

  it('вече отчетен номер връща часа на първото отчитане', () => {
    const expected = { result: 'duplicate', recordedAt: passage.recordedAt };
    expect(validateEntry(12, ivan, passage)).toEqual(expected);
    // И когато номерът не е в списъка: повторението е по-важно.
    expect(validateEntry(12, null, passage)).toEqual(expected);
  });

  it('номер извън списъка иска потвърждение', () => {
    expect(validateEntry(57, null, null)).toEqual({ result: 'unknown' });
  });
});
