import { parseGpx, thin } from '../parse';
import type { RoutePoint } from '../types';

// Прави GPX текст с една следа. Всяка точка е [lat, lng, ele]; ele може да липсва.
function gpx(points: [number, number, number?][]): string {
  const trkpts = points
    .map(([lat, lng, ele]) =>
      ele === undefined
        ? `<trkpt lat="${lat}" lon="${lng}"/>`
        : `<trkpt lat="${lat}" lon="${lng}"><ele>${ele}</ele></trkpt>`,
    )
    .join('');
  return `<?xml version="1.0"?><gpx version="1.1"><trk><trkseg>${trkpts}</trkseg></trk></gpx>`;
}

describe('parseGpx', () => {
  it('чете точките и смята дължината', () => {
    const route = parseGpx(
      gpx([
        [42, 23, 500],
        [43, 23, 500],
      ]),
    );
    expect(route?.points).toHaveLength(2);
    expect(route?.distanceM).toBeCloseTo(111_195, -1);
    expect(route?.points[0].dist).toBe(0);
  });

  it('височини 100 → 150 → 120 → 170 дават изкачване 100 m', () => {
    const route = parseGpx(
      gpx([
        [42, 23, 100],
        [42.001, 23, 150],
        [42.002, 23, 120],
        [42.003, 23, 170],
      ]),
    );
    expect(route?.ascentM).toBe(100);
  });

  it('колебания от ±1 m не добавят изкачване', () => {
    const route = parseGpx(
      gpx([
        [42, 23, 100],
        [42.001, 23, 101],
        [42.002, 23, 100],
        [42.003, 23, 101],
        [42.004, 23, 100],
      ]),
    );
    expect(route?.ascentM).toBe(0);
  });

  it('точка без височина получава височината на предишната', () => {
    const route = parseGpx(
      gpx([
        [42, 23, 700],
        [42.001, 23],
      ]),
    );
    expect(route?.points[1].ele).toBe(700);
  });

  it('чете rtept, ако няма trkpt', () => {
    const xml = '<gpx><rte><rtept lat="42" lon="23"/><rtept lat="42.01" lon="23"/></rte></gpx>';
    expect(parseGpx(xml)?.points).toHaveLength(2);
  });

  it('файл без точки връща null', () => {
    expect(parseGpx('<gpx version="1.1"><trk><trkseg></trkseg></trk></gpx>')).toBeNull();
  });

  it('текст, който не е GPX, връща null', () => {
    expect(parseGpx('това не е xml')).toBeNull();
  });
});

describe('thin', () => {
  // 101 точки през 5 m по права линия: от 0 до 500 m.
  const points: RoutePoint[] = Array.from({ length: 101 }, (_, i) => ({
    lat: 42,
    lng: 23,
    ele: 0,
    dist: i * 5,
  }));

  it('пази първата и последната точка', () => {
    const result = thin(points);
    expect(result[0]).toBe(points[0]);
    expect(result[result.length - 1]).toBe(points[100]);
  });

  it('пази точки през поне 20 m', () => {
    const result = thin(points);
    expect(result).toHaveLength(26);
    for (let i = 1; i < result.length; i++) {
      expect(result[i].dist - result[i - 1].dist).toBeGreaterThanOrEqual(20);
    }
  });
});
