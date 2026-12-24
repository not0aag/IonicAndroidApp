import { Coordinates, DistanceUnit } from '../models/station';

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineKm(from: Coordinates, to: Coordinates): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

export function convertDistance(km: number, unit: DistanceUnit): number {
  return unit === 'mi' ? km * 0.621371 : km;
}

export function formatDistance(km: number | null, unit: DistanceUnit): string {
  if (km === null || Number.isNaN(km)) {
    return '—';
  }
  const value = convertDistance(km, unit);
  if (value < 0.1) {
    const metres = unit === 'mi' ? Math.round(value * 5280) : Math.round(km * 1000);
    return unit === 'mi' ? `${metres} ft` : `${metres} m`;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${unit}`;
}
