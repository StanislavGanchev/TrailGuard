import { haversine } from '../geo';

describe('haversine', () => {
  it('един градус по ширина е около 111 195 m', () => {
    const d = haversine({ lat: 42, lng: 23 }, { lat: 43, lng: 23 });
    expect(d).toBeCloseTo(111_195, -1);
  });

  it('една и съща точка дава 0 m', () => {
    expect(haversine({ lat: 42.6, lng: 23.3 }, { lat: 42.6, lng: 23.3 })).toBe(0);
  });
});
