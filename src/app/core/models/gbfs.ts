export interface GbfsStationInformation {
  station_id: string;
  name: string;
  lat: number;
  lon: number;
  capacity?: number;
  address?: string;
}

export interface GbfsStationStatus {
  station_id: string;
  num_bikes_available: number;
  num_docks_available: number;
  is_installed?: boolean | number;
  is_renting?: boolean | number;
  is_returning?: boolean | number;
  last_reported?: number;
  status?: string;
}

export interface GbfsStationInformationResponse {
  last_updated: number;
  ttl: number;
  data: {
    stations: GbfsStationInformation[];
  };
}

export interface GbfsStationStatusResponse {
  last_updated: number;
  ttl: number;
  data: {
    stations: GbfsStationStatus[];
  };
}

export interface BundledStationRecord {
  id: number | string;
  stationName: string;
  availableDocks: number;
  totalDocks: number;
  latitude: number;
  longitude: number;
  statusValue: string;
  statusKey: number;
  availableBikes: number;
  city: string;
}
