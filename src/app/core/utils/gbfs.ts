import {
  BundledStationRecord,
  GbfsStationInformation,
  GbfsStationStatus,
} from '../models/gbfs';
import { Station } from '../models/station';
import { asBoolean } from './boolean-flag';

function statusFromFlags(
  isInstalled: boolean,
  isRenting: boolean,
  statusText?: string
): Station['status'] {
  if (statusText) {
    const normalized = statusText.toUpperCase();
    if (normalized.includes('IN_SERVICE') || normalized === 'IN SERVICE') {
      return isInstalled && isRenting ? 'in_service' : 'out_of_service';
    }
    if (normalized.includes('OUT') || normalized.includes('NOT_IN_SERVICE')) {
      return 'out_of_service';
    }
  }
  return isInstalled && isRenting ? 'in_service' : 'out_of_service';
}

export function joinGbfsStations(
  information: GbfsStationInformation[],
  statuses: GbfsStationStatus[]
): Station[] {
  const statusById = new Map(statuses.map((status) => [status.station_id, status]));

  return information
    .map((info) => {
      const status = statusById.get(info.station_id);
      const isInstalled = asBoolean(status?.is_installed, true);
      const isRenting = asBoolean(status?.is_renting, true);
      const isReturning = asBoolean(status?.is_returning, true);
      const capacity = info.capacity ?? (status ? status.num_bikes_available + status.num_docks_available : 0);

      return {
        id: String(info.station_id),
        name: info.name.trim(),
        address: (info.address?.trim() || info.name).trim(),
        latitude: info.lat,
        longitude: info.lon,
        capacity,
        availableBikes: status?.num_bikes_available ?? 0,
        availableDocks: status?.num_docks_available ?? 0,
        isInstalled,
        isRenting,
        isReturning,
        status: statusFromFlags(isInstalled, isRenting, status?.status),
        lastReported: status?.last_reported ?? null,
        city: 'Toronto',
      } satisfies Station;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function normalizeBundledStations(records: BundledStationRecord[]): Station[] {
  return records
    .map((record) => {
      const inService = record.statusKey === 1 || record.statusValue === 'In Service';
      return {
        id: String(record.id),
        name: record.stationName.trim(),
        address: record.stationName.trim(),
        latitude: record.latitude,
        longitude: record.longitude,
        capacity: record.totalDocks,
        availableBikes: record.availableBikes,
        availableDocks: record.availableDocks,
        isInstalled: inService,
        isRenting: inService,
        isReturning: inService,
        status: inService ? 'in_service' : 'out_of_service',
        lastReported: null,
        city: record.city || 'Toronto',
      } satisfies Station;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function isBundledStationRecord(value: unknown): value is BundledStationRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    (typeof record['id'] === 'number' || typeof record['id'] === 'string') &&
    typeof record['stationName'] === 'string' &&
    typeof record['latitude'] === 'number' &&
    typeof record['longitude'] === 'number'
  );
}
