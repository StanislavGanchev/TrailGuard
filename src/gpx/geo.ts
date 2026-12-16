// Радиусът на Земята в метри (средният, който ползва и формулата на хаверсинусите).
const EARTH_RADIUS_M = 6_371_000;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

// Разстоянието между две точки по повърхността на Земята в метри
// (формулата на хаверсинусите, т. 2.6 на дипломната).
export function haversine(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const phi1 = toRadians(a.lat);
  const phi2 = toRadians(b.lat);
  const dPhi = toRadians(b.lat - a.lat);
  const dLambda = toRadians(b.lng - a.lng);

  const h = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}
