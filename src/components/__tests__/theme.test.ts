import { colors, statusStyles } from '../theme';

// Контраст по WCAG 2.1: (L1 + 0.05) / (L2 + 0.05), където L е относителната яркост.
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('контраст на цветовете (Н9: поне 4.5:1)', () => {
  const pairs: [string, string, string][] = [
    ['текст', colors.text, colors.background],
    ['вторичен текст', colors.textMuted, colors.background],
    ['основен бутон', colors.onPrimary, colors.primary],
    ['второстепенен бутон', colors.onSecondary, colors.secondary],
    ['опасен бутон и грешка', colors.onDanger, colors.danger],
    ['грешка под поле', colors.danger, colors.background],
    ['неактивен бутон', colors.onDisabled, colors.disabled],
    ...Object.entries(statusStyles).map(
      ([kind, s]) => [`статус ${kind}`, s.text, s.background] as [string, string, string],
    ),
  ];

  it.each(pairs)('%s', (_name, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it('проверката работи: черно на бяло е 21:1', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  });
});
