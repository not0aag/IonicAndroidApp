import { Station } from '../models/station';

export function directionsUrl(station: Station): string {
  const destination = `${station.latitude},${station.longitude}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export function geoUrl(station: Station): string {
  return `geo:${station.latitude},${station.longitude}?q=${station.latitude},${station.longitude}(${encodeURIComponent(station.name)})`;
}

export function shareText(station: Station): string {
  return `${station.name}: ${station.availableBikes} bikes, ${station.availableDocks} docks. ${directionsUrl(station)}`;
}
