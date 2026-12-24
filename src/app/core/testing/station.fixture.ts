import { Station } from '../models/station';

export function makeStation(overrides: Partial<Station> = {}): Station {
  return {
    id: '7000',
    name: 'Fort York Blvd / Capreol Ct',
    address: 'Fort York Blvd / Capreol Ct',
    latitude: 43.6397,
    longitude: -79.3961,
    capacity: 20,
    availableBikes: 8,
    availableDocks: 12,
    isInstalled: true,
    isRenting: true,
    isReturning: true,
    status: 'in_service',
    lastReported: 1_700_000_000,
    city: 'Toronto',
    ...overrides,
  };
}
