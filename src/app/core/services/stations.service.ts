import { HttpClient } from '@angular/common/http';
import { Injectable, OnDestroy } from '@angular/core';
import { App } from '@capacitor/app';
import {
  BehaviorSubject,
  Observable,
  catchError,
  combineLatest,
  firstValueFrom,
  forkJoin,
  map,
  skip,
  throwError,
} from 'rxjs';
import { environment } from '../../../environments/environment';
import { STATIONS_CACHE_KEY } from '../constants/storage-keys';
import {
  BundledStationRecord,
  GbfsStationInformationResponse,
  GbfsStationStatusResponse,
} from '../models/gbfs';
import { DataSource, Station, StationCache } from '../models/station';
import { isBundledStationRecord, joinGbfsStations, normalizeBundledStations } from '../utils/gbfs';
import { NetworkStatusService } from './network-status.service';
import { SettingsService } from './settings.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class StationsService implements OnDestroy {
  private readonly stationsSubject = new BehaviorSubject<Station[]>([]);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  private readonly lastUpdatedSubject = new BehaviorSubject<Date | null>(null);
  private readonly sourceSubject = new BehaviorSubject<DataSource>('bundled');
  private readonly byId = new Map<string, Station>();

  private refreshTimer: ReturnType<typeof setInterval> | null = null;
  private started = false;
  private appStateHandle: { remove: () => Promise<void> } | null = null;
  private inForeground = true;

  readonly stations$: Observable<Station[]> = this.stationsSubject.asObservable();
  readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();
  readonly error$: Observable<string | null> = this.errorSubject.asObservable();
  readonly lastUpdated$: Observable<Date | null> = this.lastUpdatedSubject.asObservable();
  readonly source$: Observable<DataSource> = this.sourceSubject.asObservable();
  readonly offlineBanner$: Observable<string | null> = combineLatest([
    this.sourceSubject,
    this.lastUpdatedSubject,
    this.network.online$,
  ]).pipe(
    map(([source, updated, online]) => {
      if (online && source === 'live') {
        return null;
      }
      if (!updated) {
        return source === 'bundled'
          ? 'Offline: showing bundled station snapshot'
          : 'Offline: live station data is unavailable';
      }
      const stamp = updated.toLocaleString();
      if (source === 'cache') {
        return `Offline: showing data from ${stamp}`;
      }
      if (source === 'bundled') {
        return `Offline: showing bundled snapshot from ${stamp}`;
      }
      return online ? null : `Offline: showing data from ${stamp}`;
    })
  );

  constructor(
    private readonly http: HttpClient,
    private readonly storage: StorageService,
    private readonly network: NetworkStatusService,
    private readonly settings: SettingsService
  ) {}

  get snapshot(): Station[] {
    return this.stationsSubject.value;
  }

  getById(id: string): Station | undefined {
    return this.byId.get(id);
  }

  async start(): Promise<void> {
    if (this.started) {
      return;
    }
    this.started = true;
    await this.network.start();
    await this.settings.init();
    await this.refresh();
    this.bindAutoRefresh();
    this.settings.settings$.subscribe(() => this.bindAutoRefresh());
    this.network.online$.pipe(skip(1)).subscribe((online) => {
      if (online && this.sourceSubject.value !== 'live') {
        void this.refresh();
      }
    });
    void this.bindAppState();
  }

  async refresh(): Promise<void> {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    try {
      if (this.network.online) {
        const live = await this.fetchLiveStations();
        this.applyStations(live, 'live', new Date());
        await this.persistCache(live);
        return;
      }
      await this.loadFallback('Device is offline');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load live station data';
      await this.loadFallback(message);
    } finally {
      this.loadingSubject.next(false);
    }
  }

  async clearCache(): Promise<void> {
    await this.storage.remove(STATIONS_CACHE_KEY);
  }

  ngOnDestroy(): void {
    this.clearTimer();
    void this.appStateHandle?.remove();
  }

  private async fetchLiveStations(): Promise<Station[]> {
    const response = await firstValueFrom(
      forkJoin({
        information: this.http.get<GbfsStationInformationResponse>(
          environment.gbfs.stationInformationUrl
        ),
        status: this.http.get<GbfsStationStatusResponse>(environment.gbfs.stationStatusUrl),
      }).pipe(catchError((error: unknown) => throwError(() => error)))
    );

    const information = response.information?.data?.stations ?? [];
    const statuses = response.status?.data?.stations ?? [];
    if (!information.length) {
      throw new Error('GBFS station information was empty');
    }
    return joinGbfsStations(information, statuses);
  }

  private async loadFallback(reason: string): Promise<void> {
    const cached = await this.storage.get<StationCache>(STATIONS_CACHE_KEY);
    if (cached?.stations?.length) {
      this.applyStations(cached.stations, 'cache', new Date(cached.savedAt));
      this.errorSubject.next(null);
      return;
    }

    try {
      const bundled = await this.fetchBundledStations();
      this.applyStations(bundled, 'bundled', new Date());
      this.errorSubject.next(null);
    } catch {
      this.errorSubject.next(reason);
    }
  }

  private async fetchBundledStations(): Promise<Station[]> {
    const payload = await firstValueFrom(this.http.get<unknown>(environment.bundledStationsUrl));
    if (!Array.isArray(payload) || !payload.every(isBundledStationRecord)) {
      throw new Error('Bundled station data is invalid');
    }
    return normalizeBundledStations(payload as BundledStationRecord[]);
  }

  private applyStations(stations: Station[], source: DataSource, updatedAt: Date): void {
    this.byId.clear();
    for (const station of stations) {
      this.byId.set(station.id, station);
    }
    this.stationsSubject.next(stations);
    this.sourceSubject.next(source);
    this.lastUpdatedSubject.next(updatedAt);
  }

  private async persistCache(stations: Station[]): Promise<void> {
    const cache: StationCache = {
      savedAt: new Date().toISOString(),
      stations,
    };
    await this.storage.set(STATIONS_CACHE_KEY, cache);
  }

  private bindAutoRefresh(): void {
    this.clearTimer();
    if (!this.settings.snapshot.autoRefresh) {
      return;
    }
    this.refreshTimer = setInterval(() => {
      if (this.inForeground && this.network.online) {
        void this.refresh();
      }
    }, environment.refreshIntervalMs);
  }

  private clearTimer(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  private async bindAppState(): Promise<void> {
    try {
      this.appStateHandle = await App.addListener('appStateChange', ({ isActive }) => {
        this.inForeground = isActive;
        if (isActive && this.settings.snapshot.autoRefresh) {
          void this.refresh();
        }
      });
    } catch {
      document.addEventListener('visibilitychange', () => {
        this.inForeground = document.visibilityState === 'visible';
      });
    }
  }
}
