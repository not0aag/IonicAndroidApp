import { Coordinates, Station, StationFilter, StationSort } from '../models/station';
import { haversineKm } from './distance';

export interface StationQuery {
  search: string;
  filter: StationFilter;
  sort: StationSort;
  favouriteIds: ReadonlySet<string>;
  origin: Coordinates | null;
}

export function matchesSearch(station: Station, search: string): boolean {
  const query = search.trim().toLowerCase();
  if (!query) {
    return true;
  }
  return (
    station.name.toLowerCase().includes(query) ||
    station.address.toLowerCase().includes(query) ||
    station.id.toLowerCase().includes(query)
  );
}

export function matchesFilter(
  station: Station,
  filter: StationFilter,
  favouriteIds: ReadonlySet<string>
): boolean {
  switch (filter) {
    case 'bikes':
      return station.availableBikes > 0 && station.status === 'in_service';
    case 'docks':
      return station.availableDocks > 0 && station.status === 'in_service';
    case 'favourites':
      return favouriteIds.has(station.id);
    case 'all':
    default:
      return true;
  }
}

export function stationDistanceKm(station: Station, origin: Coordinates | null): number | null {
  if (!origin) {
    return null;
  }
  return haversineKm(origin, { latitude: station.latitude, longitude: station.longitude });
}

export function filterAndSortStations(stations: Station[], query: StationQuery): Station[] {
  const filtered = stations.filter(
    (station) =>
      matchesSearch(station, query.search) &&
      matchesFilter(station, query.filter, query.favouriteIds)
  );

  return filtered.sort((a, b) => {
    if (query.sort === 'bikes') {
      return b.availableBikes - a.availableBikes || a.name.localeCompare(b.name);
    }
    if (query.sort === 'distance' && query.origin) {
      const distanceA = stationDistanceKm(a, query.origin) ?? Number.POSITIVE_INFINITY;
      const distanceB = stationDistanceKm(b, query.origin) ?? Number.POSITIVE_INFINITY;
      return distanceA - distanceB || a.name.localeCompare(b.name);
    }
    return a.name.localeCompare(b.name);
  });
}
