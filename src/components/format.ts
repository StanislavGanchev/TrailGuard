// Общи формати за показване на числа и дати на български.

// 21437 → „21.4 km“
export const formatKm = (meters: number): string => `${(meters / 1000).toFixed(1)} km`;

// 1250 → „1 250 m изкачване“. Интервал пред последните три цифри (изкачването е под милион).
export function formatAscent(meters: number): string {
  const s = String(Math.round(meters));
  const grouped = s.length > 3 ? `${s.slice(0, -3)} ${s.slice(-3)}` : s;
  return `${grouped} m изкачване`;
}

// „2027-05-16“ → „16.05.2027“
export const formatDate = (isoDate: string): string => isoDate.split('-').reverse().join('.');

// Днешната дата като ГГГГ-ММ-ДД по часа на телефона.
export function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Час от ISO запис по часовника на телефона: „10:42“.
export function formatTime(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
