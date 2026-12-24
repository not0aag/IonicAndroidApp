import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import { BehaviorSubject, Observable } from 'rxjs';
import { Coordinates } from '../models/station';

export type LocationPermission = 'unknown' | 'granted' | 'denied' | 'unavailable';

@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly coordsSubject = new BehaviorSubject<Coordinates | null>(null);
  private readonly permissionSubject = new BehaviorSubject<LocationPermission>('unknown');

  readonly coordinates$: Observable<Coordinates | null> = this.coordsSubject.asObservable();
  readonly permission$: Observable<LocationPermission> = this.permissionSubject.asObservable();

  get coordinates(): Coordinates | null {
    return this.coordsSubject.value;
  }

  get permission(): LocationPermission {
    return this.permissionSubject.value;
  }

  async locate(): Promise<Coordinates | null> {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10_000,
      });
      const coords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      this.coordsSubject.next(coords);
      this.permissionSubject.next('granted');
      return coords;
    } catch {
      return this.locateWithBrowser();
    }
  }

  private locateWithBrowser(): Promise<Coordinates | null> {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.permissionSubject.next('unavailable');
      return Promise.resolve(null);
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          this.coordsSubject.next(coords);
          this.permissionSubject.next('granted');
          resolve(coords);
        },
        (error) => {
          this.permissionSubject.next(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable');
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10_000 }
      );
    });
  }
}
