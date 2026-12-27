// Превежда всяка грешка от Supabase, мрежата или кода в кратко съобщение на български.
// Всички грешки към потребителя минават оттук, за да изглеждат еднакво.

export const MESSAGES = {
  invalidCredentials: 'Грешен имейл или парола.',
  emailTaken: 'Вече има профил с този имейл.',
  weakPassword: 'Паролата трябва да е поне 6 знака.',
  offline: 'Няма връзка с интернет.',
  invalidCode: 'Грешен код на пункта.',
  raceFinished: 'Състезанието е приключило.',
  forbidden: 'Нямаш права за това действие.',
  bibTaken: 'Този номер вече е зает.',
  generic: 'Нещо се обърка. Опитай пак.',
} as const;

type ErrorLike = {
  name?: unknown;
  message?: unknown;
  code?: unknown;
  status?: unknown;
};

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

// React Native връща „Network request failed“, браузърът „Failed to fetch“, Node „fetch failed“.
// supabase-js понякога добавя името отпред („TypeError: …“), затова се търси част от текста.
const NETWORK_TEXT = /network request failed|failed to fetch|fetch failed|network error/i;

function isNetworkError(e: ErrorLike): boolean {
  // Auth клиентът обвива неуспешния fetch в AuthRetryableFetchError със status 0.
  // Със status 5xx същата грешка значи проблем на сървъра, а не липса на връзка.
  if (text(e.name) === 'AuthRetryableFetchError' && e.status === 0) {
    return true;
  }
  return NETWORK_TEXT.test(text(e.message));
}

export function toBgMessage(error: unknown): string {
  if (error === null || typeof error !== 'object') {
    return MESSAGES.generic;
  }

  const e = error as ErrorLike;
  const code = text(e.code);
  const message = text(e.message);

  // Кодове от PostgreSQL, които функциите в базата връщат нарочно.
  if (code === 'P0002') return MESSAGES.invalidCode;
  if (code === '42501') return MESSAGES.forbidden;
  // Нарушена уникалност. Потребителят я среща само при зает номер на участник (1.6).
  if (code === '23505') return MESSAGES.bibTaken;

  // Нашият код от joinWithCode (точка 2.2), не идва от базата.
  if (code === 'race_finished') return MESSAGES.raceFinished;

  // Кодове от Supabase Auth; текстът е резервен вариант за по-стари версии на сървъра.
  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return MESSAGES.invalidCredentials;
  }
  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    /already (been )?registered/i.test(message)
  ) {
    return MESSAGES.emailTaken;
  }
  if (code === 'weak_password' || text(e.name) === 'AuthWeakPasswordError') {
    return MESSAGES.weakPassword;
  }

  if (isNetworkError(e)) return MESSAGES.offline;

  return MESSAGES.generic;
}
