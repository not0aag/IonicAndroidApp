import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { combineLatest } from 'rxjs';
import { DistanceUnit, Station } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { HapticsService } from '../../core/services/haptics.service';
import { LocationService } from '../../core/services/location.service';
import { SettingsService } from '../../core/services/settings.service';
import { StationsService } from '../../core/services/stations.service';
import { stationDistanceKm } from '../../core/utils/station-query';
import { StationCardComponent } from '../../shared/components/station-card/station-card.component';

@Component({
  selector: 'app-favourites',
  standalone: true,
  imports: [CommonModule, IonicModule, StationCardComponent],
  templateUrl: './favourites.page.html',
  styleUrls: ['./favourites.page.scss'],
})
export class FavouritesPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  stations: Station[] = [];
  units: DistanceUnit = 'km';

  constructor(
    private readonly favourites: FavouritesService,
    private readonly stationsService: StationsService,
    private readonly settings: SettingsService,
    private readonly location: LocationService,
    private readonly haptics: HapticsService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    combineLatest([
      this.favourites.ids$,
      this.stationsService.stations$,
      this.settings.settings$,
      this.location.coordinates$,
    ])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([ids, stations, settings]) => {
        const byId = new Map(stations.map((station) => [station.id, station]));
        this.stations = ids
          .map((id) => byId.get(id))
          .filter((station): station is Station => !!station);
        this.units = settings.units;
      });
  }

  openStation(station: Station): void {
    void this.router.navigate(['/tabs/stations', station.id]);
  }

  async removeFavourite(station: Station): Promise<void> {
    await this.favourites.remove(station.id);
    await this.haptics.tap();
  }

  distanceFor(station: Station): number | null {
    return stationDistanceKm(station, this.location.coordinates);
  }
}
