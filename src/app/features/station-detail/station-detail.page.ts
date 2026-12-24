import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { combineLatest } from 'rxjs';
import { DistanceUnit, Station } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { HapticsService } from '../../core/services/haptics.service';
import { LocationService } from '../../core/services/location.service';
import { SettingsService } from '../../core/services/settings.service';
import { ShareService } from '../../core/services/share.service';
import { StationsService } from '../../core/services/stations.service';
import { availabilityLabel } from '../../core/utils/availability';
import { stationDistanceKm } from '../../core/utils/station-query';
import { directionsUrl } from '../../core/utils/maps';
import { AvailabilityBarComponent } from '../../shared/components/availability-bar/availability-bar.component';
import { DistancePipe } from '../../shared/pipes/distance.pipe';

@Component({
  selector: 'app-station-detail',
  standalone: true,
  imports: [CommonModule, IonicModule, AvailabilityBarComponent, DistancePipe],
  templateUrl: './station-detail.page.html',
  styleUrls: ['./station-detail.page.scss'],
})
export class StationDetailPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  station: Station | null = null;
  favourite = false;
  units: DistanceUnit = 'km';
  distanceKm: number | null = null;
  missing = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly stations: StationsService,
    private readonly favourites: FavouritesService,
    private readonly settings: SettingsService,
    private readonly location: LocationService,
    private readonly share: ShareService,
    private readonly haptics: HapticsService
  ) {}

  get availabilityText(): string {
    return this.station ? availabilityLabel(this.station) : '';
  }

  ngOnInit(): void {
    combineLatest([
      this.route.paramMap,
      this.stations.stations$,
      this.favourites.ids$,
      this.settings.settings$,
      this.location.coordinates$,
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([params, stations, favouriteIds, settings]) => {
        const id = params.get('id');
        this.units = settings.units;
        this.station = id ? stations.find((item) => item.id === id) ?? this.stations.getById(id) ?? null : null;
        this.missing = !!id && stations.length > 0 && !this.station;
        this.favourite = !!this.station && favouriteIds.includes(this.station.id);
        this.distanceKm = this.station ? stationDistanceKm(this.station, this.location.coordinates) : null;
      });
  }

  async toggleFavourite(): Promise<void> {
    if (!this.station) {
      return;
    }
    await this.favourites.toggle(this.station.id);
    await this.haptics.tap();
  }

  openDirections(): void {
    if (!this.station) {
      return;
    }
    window.open(directionsUrl(this.station), '_blank', 'noopener');
  }

  async shareStation(): Promise<void> {
    if (!this.station) {
      return;
    }
    await this.share.shareStation(this.station);
  }

  goBack(): void {
    void this.router.navigate(['/tabs/stations']);
  }
}
