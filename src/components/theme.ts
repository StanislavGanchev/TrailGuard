// Общите цветове, размери и отстъпи. Приложението се ползва навън, на слънце
// и с ръкавици, затова текстът е едър, бутоните са високи, а контрастът е поне 4.5:1
// (проверява се в __tests__/theme.test.ts).

// Основни цветове: тъмнозелено (primary), бежово (secondary) и бяло (background).
export const colors = {
  background: '#FFFFFF',
  surface: '#F6F1E6',
  text: '#1B2421',
  textMuted: '#4F5B57',
  border: '#8A9591',
  primary: '#1E4D3A',
  onPrimary: '#FFFFFF',
  secondary: '#EDE3CF',
  onSecondary: '#3D2F1C',
  danger: '#B3261E',
  onDanger: '#FFFFFF',
  disabled: '#C9D0CD',
  onDisabled: '#4F5B57',
} as const;

// Статусите идват от изгледа runner_status в базата (Приложение А).
export type RunnerStatusKind = 'on_course' | 'finished' | 'dnf' | 'not_seen';

// Цвят и текст за статуса на бегач на таблото (точка 3.1).
export const statusStyles: Record<
  RunnerStatusKind,
  { label: string; background: string; text: string }
> = {
  on_course: { label: 'На трасето', background: '#1D4ED8', text: '#FFFFFF' },
  finished: { label: 'Финиширал', background: '#15803D', text: '#FFFFFF' },
  dnf: { label: 'Отпаднал', background: '#B91C1C', text: '#FFFFFF' },
  not_seen: { label: 'Без отчитане', background: '#E5E7EB', text: '#1B2421' },
};

export const fontSize = {
  small: 14,
  body: 16,
  large: 20,
  title: 28,
  // Номерът на бегача при отчитане (точка 2.3).
  bib: 40,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = 8;

// Минимална височина на бутон и поле: удобна и с ръкавици.
export const touchHeight = 56;
