import { haversine } from './geo';
import type { RoutePoint } from './types';

// Докосване по-далеч от това от трасето не поставя пункт.
export const MAX_TAP_DISTANCE_M = 200;

// Най-близката до докоснатото място точка от трасето, като се търси само
// сред точките строго след minDist метра от старта (след последния пункт).
// Връща null, ако и най-близката е на повече от 200 m.
//
// Защо само след последния пункт: на кръгово трасе стартът и финалът са на едно място,
// а при „отиване-връщане“ пътят се застъпва. Ако се търси по цялото трасе,
// пунктът от връщането би получил километъра от отиването.
export function nearestPointAfter(
  route: RoutePoint[],
  tap: { lat: number; lng: number },
  minDist: number,
): RoutePoint | null {
  let best: RoutePoint | null = null;
  let bestDistance = Infinity;

  for (const p of route) {
    if (p.dist <= minDist) continue;
    const d = haversine(p, tap);
    if (d < bestDistance) {
      best = p;
      bestDistance = d;
    }
  }

  return bestDistance <= MAX_TAP_DISTANCE_M ? best : null;
}
