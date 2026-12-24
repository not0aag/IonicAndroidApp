import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { STATIONS_CACHE_KEY } from '../constants/storage-keys';
import { StationCache } from '../models/station';
import { makeStation } from '../testing/station.fixture';
import { NetworkStatusService } from './network-status.service';
import { SettingsService } from './settings.service';
import { StationsService } from './stations.service';
import { StorageService } from './storage.service';

describe('StationsService', () => {
  let service: StationsService;
  let http: HttpTestingController;
  let storage: jasmine.SpyObj<StorageService>;
  let network: { online: boolean; online$: BehaviorSubject<boolean>; start: jasmine.Spy };

  beforeEach(() => {
    storage = jasmine.createSpyObj<StorageService>('StorageService', ['get', 'set', 'remove']);
    storage.get.and.resolveTo(null);
    storage.set.and.resolveTo();
    storage.remove.and.resolveTo();

    network = {
      online: true,
      online$: new BehaviorSubject(true),
      start: jasmine.createSpy('start').and.resolveTo(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        StationsService,
        { provide: StorageService, useValue: storage },
        { provide: NetworkStatusService, useValue: network },
        {
          provide: SettingsService,
          useValue: {
            snapshot: { theme: 'system', units: 'km', autoRefresh: false },
            settings$: { subscribe: () => ({ unsubscribe() {} }) },
            init: () => Promise.resolve(),
          },
        },
      ],
    });

    service = TestBed.inject(StationsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('joins live GBFS feeds and caches the result', async () => {
    const refresh = service.refresh();

    const infoReq = http.expectOne(environment.gbfs.stationInformationUrl);
    const statusReq = http.expectOne(environment.gbfs.stationStatusUrl);
    infoReq.flush({
      last_updated: 1,
      ttl: 1,
      data: {
        stations: [{ station_id: '7000', name: 'Fort York', lat: 43.64, lon: -79.39, capacity: 20 }],
      },
    });
    statusReq.flush({
      last_updated: 1,
      ttl: 1,
      data: {
        stations: [
          {
            station_id: '7000',
            num_bikes_available: 5,
            num_docks_available: 15,
            is_installed: true,
            is_renting: true,
          },
        ],
      },
    });

    await refresh;

    expect(service.snapshot[0].availableBikes).toBe(5);
    expect(service.getById('7000')?.name).toBe('Fort York');
    expect(storage.set).toHaveBeenCalled();
    const cache = storage.set.calls.mostRecent().args[1] as StationCache;
    expect(storage.set.calls.mostRecent().args[0]).toBe(STATIONS_CACHE_KEY);
    expect(cache.stations[0].id).toBe('7000');
  });

  it('falls back to cache when the live feed fails', async () => {
    storage.get.and.resolveTo({
      savedAt: '2026-01-01T00:00:00.000Z',
      stations: [makeStation({ id: 'cached', name: 'Cached Station' })],
    });

    const refresh = service.refresh();
    flushLiveFailure();
    await refresh;

    expect(service.snapshot[0].id).toBe('cached');
  });

  it('falls back to bundled JSON when cache is empty', async () => {
    storage.get.and.resolveTo(null);
    const refresh = service.refresh();
    flushLiveFailure();
    const bundled = await waitForRequest(environment.bundledStationsUrl);
    bundled.flush([
      {
        id: 1,
        stationName: 'Jarvis St / Carleton St',
        availableDocks: 8,
        totalDocks: 15,
        latitude: 43.66207,
        longitude: -79.37617,
        statusValue: 'In Service',
        statusKey: 1,
        availableBikes: 7,
        city: 'Toronto',
      },
    ]);
    await refresh;

    expect(service.snapshot[0].name).toBe('Jarvis St / Carleton St');
  });

  it('starts, looks up stations, and clears the cache', async () => {
    const start = service.start();
    const infoReq = await waitForRequest(environment.gbfs.stationInformationUrl);
    const statusReq = await waitForRequest(environment.gbfs.stationStatusUrl);
    infoReq.flush({
      last_updated: 1,
      ttl: 1,
      data: {
        stations: [{ station_id: '7000', name: 'Fort York', lat: 43.64, lon: -79.39, capacity: 20 }],
      },
    });
    statusReq.flush({
      last_updated: 1,
      ttl: 1,
      data: {
        stations: [
          {
            station_id: '7000',
            num_bikes_available: 5,
            num_docks_available: 15,
            is_installed: true,
            is_renting: true,
          },
        ],
      },
    });
    await start;
    expect(service.getById('7000')?.availableBikes).toBe(5);
    await service.clearCache();
    expect(storage.remove).toHaveBeenCalled();
    service.ngOnDestroy();
  });

  it('records an error when live, cache, and bundled data all fail', async () => {
    storage.get.and.resolveTo(null);
    const refresh = service.refresh();
    flushLiveFailure();
    const bundled = await waitForRequest(environment.bundledStationsUrl);
    bundled.flush('bad', { status: 500, statusText: 'Server Error' });
    await refresh;
    expect(service.snapshot.length).toBe(0);
  });

  it('uses cache immediately when offline', async () => {
    network.online = false;
    storage.get.and.resolveTo({
      savedAt: '2026-02-02T00:00:00.000Z',
      stations: [makeStation({ id: 'offline' })],
    });

    await service.refresh();
    expect(service.snapshot[0].id).toBe('offline');
    http.expectNone(environment.gbfs.stationInformationUrl);
  });

  async function waitForRequest(url: string) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const matches = http.match(url);
      if (matches.length) {
        return matches[0];
      }
      await Promise.resolve();
    }
    return http.expectOne(url);
  }

  function flushLiveFailure(): void {
    const info = http.expectOne(environment.gbfs.stationInformationUrl);
    const status = http.expectOne(environment.gbfs.stationStatusUrl);
    info.flush('nope', { status: 500, statusText: 'Server Error' });
    if (!status.cancelled) {
      status.flush('nope', { status: 500, statusText: 'Server Error' });
    }
  }
});
