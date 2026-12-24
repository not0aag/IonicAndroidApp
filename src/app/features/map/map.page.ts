import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { IonicModule, ModalController } from '@ionic/angular';
import * as L from 'leaflet';
import 'leaflet.markercluster';
import { combineLatest } from 'rxjs';
import { Station } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { LocationService } from '../../core/services/location.service';
import { StationsService } from '../../core/services/stations.service';
import { ToastService } from '../../core/services/toast.service';
import { availabilityTone } from '../../core/utils/availability';
import { OfflineBannerComponent } from '../../shared/components/offline-banner/offline-banner.component';
import { StationSheetComponent } from './station-sheet.component';

const TORONTO: L.LatLngExpression = [43.6532, -79.3832];

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, IonicModule, OfflineBannerComponent],
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
})
export class MapPage implements AfterViewInit, OnDestroy {
  @ViewChild('mapHost', { static: true }) mapHost!: ElementRef<HTMLDivElement>;

  private readonly destroyRef = inject(DestroyRef);
  private map: L.Map | null = null;
  private cluster: L.MarkerClusterGroup | null = null;
  private userMarker: L.Marker | null = null;
  private stations: Station[] = [];

  banner: string | null = null;
  locating = false;

  constructor(
    private readonly stationsService: StationsService,
    private readonly location: LocationService,
    private readonly favourites: FavouritesService,
    private readonly toast: ToastService,
    private readonly modalController: ModalController,
    private readonly router: Router
  ) {}

  ngAfterViewInit(): void {
    this.map = L.map(this.mapHost.nativeElement, {
      zoomControl: true,
      attributionControl: true,
    }).setView(TORONTO, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    this.cluster = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 48 });
    this.map.addLayer(this.cluster);

    combineLatest([this.stationsService.stations$, this.stationsService.offlineBanner$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([stations, banner]) => {
        this.stations = stations;
        this.banner = banner;
        this.renderMarkers();
      });

    setTimeout(() => this.map?.invalidateSize(), 150);
  }

  ionViewDidEnter(): void {
    setTimeout(() => this.map?.invalidateSize(), 80);
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = null;
  }

  async locateMe(): Promise<void> {
    this.locating = true;
    const coords = await this.location.locate();
    this.locating = false;
    if (!coords || !this.map) {
      const reason =
        this.location.permission === 'denied'
          ? 'Location permission was denied. Enable it in system settings to centre the map.'
          : 'Unable to read your current location.';
      await this.toast.show(reason, 'warning');
      return;
    }

    const latLng: L.LatLngExpression = [coords.latitude, coords.longitude];
    if (this.userMarker) {
      this.userMarker.setLatLng(latLng);
    } else {
      this.userMarker = L.marker(latLng, {
        icon: L.divIcon({ className: 'user-marker-wrap', html: '<div class="user-marker"></div>', iconSize: [16, 16] }),
        title: 'Your location',
        keyboard: true,
      }).addTo(this.map);
    }
    this.map.setView(latLng, 15);
  }

  private renderMarkers(): void {
    if (!this.cluster) {
      return;
    }
    this.cluster.clearLayers();
    for (const station of this.stations) {
      const tone = availabilityTone(station);
      const marker = L.marker([station.latitude, station.longitude], {
        icon: L.divIcon({
          className: 'station-marker-wrap',
          html: `<div class="station-marker ${tone}"></div>`,
          iconSize: [18, 18],
        }),
        title: station.name,
        keyboard: true,
        alt: `${station.name}, ${station.availableBikes} bikes available`,
      });
      marker.on('click', () => {
        void this.openSheet(station);
      });
      this.cluster.addLayer(marker);
    }
  }

  private async openSheet(station: Station): Promise<void> {
    const modal = await this.modalController.create({
      component: StationSheetComponent,
      componentProps: {
        station,
        favourite: this.favourites.isFavourite(station.id),
      },
      breakpoints: [0, 0.38, 0.7],
      initialBreakpoint: 0.38,
      handle: true,
    });
    await modal.present();
    const { data, role } = await modal.onDidDismiss<{ stationId?: string }>();
    if (role === 'details' && data?.stationId) {
      void this.router.navigate(['/tabs/stations', data.stationId]);
    }
  }
}
