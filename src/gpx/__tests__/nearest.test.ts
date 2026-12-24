import { haversine } from '../geo';
import { nearestPointAfter } from '../nearest';
import type { RoutePoint } from '../types';

// Трасе от точки [lat, lng]; dist се смята с haversine, както в parseGpx.
function makeRoute(coords: [number, number][]): RoutePoint[] {
  const route: RoutePoint[] = [];
  for (const [lat, lng] of coords) {
    const prev = route[route.length - 1];
    const dist = prev ? prev.dist + haversine(prev, { lat, lng }) : 0;
    route.push({ lat, lng, ele: 0, dist });
  }
  return route;
}

// 0.001° по ширина е около 111 m.
const STEP = 0.001;

describe('nearestPointAfter', () => {
  // Права линия на север: 51 точки, около 5.6 km.
  const straight = makeRoute(
    Array.from({ length: 51 }, (_, i): [number, number] => [42 + i * STEP, 23]),
  );

  it('на права линия докосване до 2-рия километър дава около 2 000 m', () => {
    // 2 000 m / 111 195 m на градус ≈ 0.018°; докосване леко встрани (около 40 m).
    const p = nearestPointAfter(straight, { lat: 42 + 0.018, lng: 23.0005 }, 0);
    expect(p).not.toBeNull();
    expect(Math.abs(p!.dist - 2000)).toBeLessThan(60);
  });

  it('на кръгово трасе докосване до старта с minDist 5 000 m дава точка от края', () => {
    // Правоъгълник около 2.2 × 1.7 km (общо около 7.7 km): на север, на изток, на юг, на запад и обратно в старта.
    const coords: [number, number][] = [];
    for (let i = 0; i <= 20; i++) coords.push([42 + i * STEP, 23]);
    for (let i = 1; i <= 20; i++) coords.push([42.02, 23 + i * STEP]);
    for (let i = 1; i <= 20; i++) coords.push([42.02 - i * STEP, 23.02]);
    for (let i = 1; i <= 20; i++) coords.push([42, 23.02 - i * STEP]);
    const loop = makeRoute(coords);

    const p = nearestPointAfter(loop, { lat: 42, lng: 23 }, 5000);
    expect(p).not.toBeNull();
    expect(p!.dist).toBeGreaterThan(5000);
    expect(p).toBe(loop[loop.length - 1]);
  });

  it('докосване на 500 m встрани връща null', () => {
    // 0.0061° по дължина на ширина 42° е около 500 m.
    expect(nearestPointAfter(straight, { lat: 42.01, lng: 23.0061 }, 0)).toBeNull();
  });

  it('не връща точки преди minDist', () => {
    const p = nearestPointAfter(straight, { lat: 42.005, lng: 23 }, 3000);
    // Докосването е на около 555 m от старта. Точките след 3 000 m са на повече
    // от 2 km от него, затова няма резултат.
    expect(p).toBeNull();
  });
});
