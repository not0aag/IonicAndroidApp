import { AvailabilityTone, Station } from '../models/station';

export function isInService(station: Station): boolean {
  return station.status === 'in_service' && station.isInstalled && station.isRenting;
}

export function availabilityTone(station: Station): AvailabilityTone {
  if (!isInService(station)) {
    return 'offline';
  }
  if (station.availableBikes <= 0) {
    return 'empty';
  }
  if (station.availableBikes <= 2 || station.availableBikes / Math.max(station.capacity, 1) < 0.2) {
    return 'low';
  }
  return 'available';
}

export function availabilityLabel(station: Station): string {
  switch (availabilityTone(station)) {
    case 'available':
      return 'Bikes available';
    case 'low':
      return 'Low availability';
    case 'empty':
      return 'No bikes';
    case 'offline':
      return 'Out of service';
  }
}

export function occupancyRatio(station: Station): number {
  if (station.capacity <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, station.availableBikes / station.capacity));
}
