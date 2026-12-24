export type StationStatus = 'in_service' | 'out_of_service';

export type AvailabilityTone = 'available' | 'low' | 'empty' | 'offline';

export interface Station {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  capacity: number;
  availableBikes: number;
  availableDocks: number;
  isInstalled: boolean;
  isRenting: boolean;
  isReturning: boolean;
  status: StationStatus;
  lastReported: number | null;
  city: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface StationCache {
  savedAt: string;
  stations: Station[];
}

export type StationFilter = 'all' | 'bikes' | 'docks' | 'favourites';

export type StationSort = 'name' | 'distance' | 'bikes';

export type DistanceUnit = 'km' | 'mi';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface AppSettings {
  theme: ThemePreference;
  units: DistanceUnit;
  autoRefresh: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  units: 'km',
  autoRefresh: true,
};

export type DataSource = 'live' | 'cache' | 'bundled';
