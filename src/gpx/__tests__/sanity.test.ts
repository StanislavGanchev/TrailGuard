// Примерен тест от точка 0.2: проверява, че Jest и TypeScript работят.
// Истинските тестове на src/gpx идват в точки 1.2 и 1.5.
describe('Jest', () => {
  it('пуска тестове на TypeScript', () => {
    const sum = (a: number, b: number): number => a + b;
    expect(sum(2, 3)).toBe(5);
  });
});
