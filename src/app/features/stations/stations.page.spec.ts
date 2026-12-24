import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { BehaviorSubject } from 'rxjs';
import { DEFAULT_SETTINGS, Station } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { HapticsService } from '../../core/services/haptics.service';
import { LocationService } from '../../core/services/location.service';
import { SettingsService } from '../../core/services/settings.service';
import { StationsService } from '../../core/services/stations.service';
import { makeStation } from '../../core/testing/station.fixture';
import { StationsPage } from './stations.page';

describe('StationsPage', () => {
  let fixture: ComponentFixture<StationsPage>;
  let page: StationsPage;
  const stations$ = new BehaviorSubject<Station[]>([
    makeStation({ id: '1', name: 'King Street' }),
    makeStation({ id: '2', name: 'Queen Street' }),
  ]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StationsPage],
      providers: [
        provideRouter([]),
        provideIonicAngular(),
        {
          provide: StationsService,
          useValue: {
            stations$,
            loading$: new BehaviorSubject(false),
            error$: new BehaviorSubject(null),
            lastUpdated$: new BehaviorSubject(new Date()),
            offlineBanner$: new BehaviorSubject(null),
            refresh: () => Promise.resolve(),
          },
        },
        {
          provide: FavouritesService,
          useValue: {
            ids$: new BehaviorSubject<string[]>([]),
            toggle: () => Promise.resolve(true),
          },
        },
        {
          provide: SettingsService,
          useValue: { settings$: new BehaviorSubject(DEFAULT_SETTINGS) },
        },
        {
          provide: LocationService,
          useValue: {
            coordinates$: new BehaviorSubject(null),
            coordinates: null,
            locate: () => Promise.resolve(null),
          },
        },
        { provide: HapticsService, useValue: { tap: () => Promise.resolve() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StationsPage);
    page = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders stations and filters by search', () => {
    expect(page.visibleStations.length).toBe(2);
    page.onSearch('queen');
    expect(page.visibleStations.map((station) => station.id)).toEqual(['2']);
  });
});
