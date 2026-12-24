import { convertDistance, formatDistance, haversineKm } from './distance';

describe('distance utils', () => {
  it('computes a plausible Toronto distance', () => {
    const km = haversineKm(
      { latitude: 43.6532, longitude: -79.3832 },
      { latitude: 43.66207, longitude: -79.37617 }
    );
    expect(km).toBeGreaterThan(0.8);
    expect(km).toBeLessThan(1.5);
  });

  it('formats kilometres and miles', () => {
    expect(formatDistance(1.24, 'km')).toBe('1.2 km');
    expect(convertDistance(10, 'mi')).toBeCloseTo(6.21371, 4);
    expect(formatDistance(null, 'km')).toBe('—');
  });
});
