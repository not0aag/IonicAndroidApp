import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonicModule, RefresherCustomEvent } from '@ionic/angular';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { combineLatest } from 'rxjs';
import { DistanceUnit, Station, StationFilter, StationSort } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { HapticsService } from '../../core/services/haptics.service';
import { LocationService } from '../../core/services/location.service';
import { SettingsService } from '../../core/services/settings.service';
import { StationsService } from '../../core/services/stations.service';
import { filterAndSortStations, stationDistanceKm } from '../../core/utils/station-query';
import { OfflineBannerComponent } from '../../shared/components/offline-banner/offline-banner.component';
import { StationCardComponent } from '../../shared/components/station-card/station-card.component';

@Component({
  selector: 'app-stations',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ScrollingModule,
    OfflineBannerComponent,
    StationCardComponent,
  ],
  templateUrl: './stations.page.html',
  styleUrls: ['./stations.page.scss'],
})
export class StationsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  stations: Station[] = [];
  visibleStations: Station[] = [];
  loading = true;
  error: string | null = null;
  banner: string | null = null;
  lastUpdated: Date | null = null;
  search = '';
  filter: StationFilter = 'all';
  sort: StationSort = 'name';
  units: DistanceUnit = 'km';
  favouriteIds = new Set<string>();
  originKnown = false;

  constructor(
    private readonly stationsService: StationsService,
    private readonly favourites: FavouritesService,
    private readonly settings: SettingsService,
    private readonly location: LocationService,
    private readonly haptics: HapticsService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.stationsService.stations$,
      this.stationsService.loading$,
      this.stationsService.error$,
      this.stationsService.lastUpdated$,
      this.stationsService.offlineBanner$,
      this.favourites.ids$,
      this.settings.settings$,
      this.location.coordinates$,
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([stations, loading, error, lastUpdated, banner, favouriteIds, settings, origin]) => {
        this.stations = stations;
        this.loading = loading && stations.length === 0;
        this.error = error;
        this.lastUpdated = lastUpdated;
        this.banner = banner;
        this.favouriteIds = new Set(favouriteIds);
        this.units = settings.units;
        this.originKnown = !!origin;
        this.applyQuery();
      });

    void this.location.locate();
  }

  onSearch(value: string | null | undefined): void {
    this.search = value ?? '';
    this.applyQuery();
  }

  onFilter(value: string | number | undefined): void {
    if (value === 'all' || value === 'bikes' || value === 'docks' || value === 'favourites') {
      this.filter = value;
      this.applyQuery();
    }
  }

  onSort(value: string | number | undefined): void {
    if (value === 'name' || value === 'distance' || value === 'bikes') {
      this.sort = value;
      this.applyQuery();
    }
  }

  async refresh(event?: RefresherCustomEvent): Promise<void> {
    await this.stationsService.refresh();
    event?.target.complete();
  }

  openStation(station: Station): void {
    void this.router.navigate(['/tabs/stations', station.id]);
  }

  async toggleFavourite(station: Station): Promise<void> {
    await this.favourites.toggle(station.id);
    await this.haptics.tap();
  }

  distanceFor(station: Station): number | null {
    return stationDistanceKm(station, this.location.coordinates);
  }

  trackById(_index: number, station: Station): string {
    return station.id;
  }

  private applyQuery(): void {
    this.visibleStations = filterAndSortStations(this.stations, {
      search: this.search,
      filter: this.filter,
      sort: this.sort,
      favouriteIds: this.favouriteIds,
      origin: this.location.coordinates,
    });
  }
}
