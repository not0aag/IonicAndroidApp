import { makeStation } from '../testing/station.fixture';
import { availabilityTone, occupancyRatio } from './availability';

describe('availability utils', () => {
  it('classifies availability tones', () => {
    expect(availabilityTone(makeStation({ availableBikes: 10, capacity: 20 }))).toBe('available');
    expect(availabilityTone(makeStation({ availableBikes: 2, capacity: 20 }))).toBe('low');
    expect(availabilityTone(makeStation({ availableBikes: 0 }))).toBe('empty');
    expect(availabilityTone(makeStation({ status: 'out_of_service', isRenting: false }))).toBe('offline');
  });

  it('computes occupancy', () => {
    expect(occupancyRatio(makeStation({ availableBikes: 5, capacity: 20 }))).toBe(0.25);
  });
});
