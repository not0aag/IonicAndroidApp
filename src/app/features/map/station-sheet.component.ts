import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { Station } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { HapticsService } from '../../core/services/haptics.service';
import { AvailabilityBarComponent } from '../../shared/components/availability-bar/availability-bar.component';

@Component({
  selector: 'app-station-sheet',
  standalone: true,
  imports: [CommonModule, IonicModule, AvailabilityBarComponent],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ station.name }}</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="toggleFavourite()" [attr.aria-label]="favourite ? 'Remove favourite' : 'Add favourite'">
            <ion-icon slot="icon-only" [name]="favourite ? 'star' : 'star-outline'"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p class="address">{{ station.address }}</p>
      <app-availability-bar [station]="station" [showLegend]="true"></app-availability-bar>
      <ion-badge class="ion-margin-top" [color]="station.status === 'in_service' ? 'success' : 'danger'">
        {{ station.status === 'in_service' ? 'In Service' : 'Out of Service' }}
      </ion-badge>
      <ion-button expand="block" class="ion-margin-top" (click)="openDetails()">Details</ion-button>
    </ion-content>
  `,
  styles: [
    `
      .address {
        color: var(--ion-color-medium);
        margin-top: 0;
      }
    `,
  ],
})
export class StationSheetComponent {
  @Input({ required: true }) station!: Station;
  @Input() favourite = false;

  constructor(
    private readonly modalController: ModalController,
    private readonly favourites: FavouritesService,
    private readonly haptics: HapticsService
  ) {}

  async toggleFavourite(): Promise<void> {
    this.favourite = await this.favourites.toggle(this.station.id);
    await this.haptics.tap();
  }

  openDetails(): void {
    void this.modalController.dismiss({ stationId: this.station.id }, 'details');
  }
}
