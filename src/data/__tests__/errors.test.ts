import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthWeakPasswordError,
  PostgrestError,
} from '@supabase/supabase-js';

import { MESSAGES, toBgMessage } from '../errors';

const pgError = (code: string, message = '') =>
  new PostgrestError({ message, details: '', hint: '', code });

describe('toBgMessage', () => {
  it('зает номер на участник', () => {
    expect(toBgMessage(pgError('23505', 'duplicate key value violates unique constraint'))).toBe(
      MESSAGES.bibTaken,
    );
  });

  it('грешен имейл или парола', () => {
    const error = new AuthApiError('Invalid login credentials', 400, 'invalid_credentials');
    expect(toBgMessage(error)).toBe(MESSAGES.invalidCredentials);
  });

  it('грешен имейл или парола и без код (по-стар сървър)', () => {
    const error = new AuthApiError('Invalid login credentials', 400, undefined);
    expect(toBgMessage(error)).toBe(MESSAGES.invalidCredentials);
  });

  it('имейлът е зает', () => {
    const error = new AuthApiError('User already registered', 422, 'user_already_exists');
    expect(toBgMessage(error)).toBe(MESSAGES.emailTaken);
    expect(toBgMessage(new AuthApiError('Email exists', 422, 'email_exists'))).toBe(
      MESSAGES.emailTaken,
    );
  });

  it('слаба парола', () => {
    const error = new AuthWeakPasswordError('Password should be at least 6 characters', 422, [
      'length',
    ]);
    expect(toBgMessage(error)).toBe(MESSAGES.weakPassword);
    expect(toBgMessage(new AuthApiError('Weak', 422, 'weak_password'))).toBe(MESSAGES.weakPassword);
  });

  it('няма връзка: fetch в React Native', () => {
    expect(toBgMessage(new TypeError('Network request failed'))).toBe(MESSAGES.offline);
  });

  it('няма връзка: обвита от Auth клиента', () => {
    expect(toBgMessage(new AuthRetryableFetchError('Network request failed', 0))).toBe(
      MESSAGES.offline,
    );
  });

  it('няма връзка: обвита от PostgREST клиента', () => {
    expect(toBgMessage(pgError('', 'TypeError: Network request failed'))).toBe(MESSAGES.offline);
  });

  it('сървърна грешка 503 не е „няма връзка“', () => {
    expect(toBgMessage(new AuthRetryableFetchError('Service Unavailable', 503))).toBe(
      MESSAGES.generic,
    );
  });

  it('код P0002: грешен код на пункта', () => {
    expect(toBgMessage(pgError('P0002', 'invalid code'))).toBe(MESSAGES.invalidCode);
  });

  it('код race_finished: състезанието е приключило', () => {
    expect(toBgMessage(Object.assign(new Error('x'), { code: 'race_finished' }))).toBe(
      MESSAGES.raceFinished,
    );
  });

  it('код 42501: няма права', () => {
    expect(toBgMessage(pgError('42501', 'new row violates row-level security policy'))).toBe(
      MESSAGES.forbidden,
    );
  });

  it('всичко друго', () => {
    expect(toBgMessage(pgError('23503', 'foreign key violation'))).toBe(MESSAGES.generic);
  });

  it('null и undefined', () => {
    expect(toBgMessage(null)).toBe(MESSAGES.generic);
    expect(toBgMessage(undefined)).toBe(MESSAGES.generic);
  });

  it('обикновен Error и текст', () => {
    expect(toBgMessage(new Error('boom'))).toBe(MESSAGES.generic);
    expect(toBgMessage('boom')).toBe(MESSAGES.generic);
  });
});
