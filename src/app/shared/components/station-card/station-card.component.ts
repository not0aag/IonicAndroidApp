import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { DistanceUnit, Station } from '../../../core/models/station';
import { availabilityLabel, availabilityTone } from '../../../core/utils/availability';
import { pluralize } from '../../../core/utils/pluralize';
import { AvailabilityBarComponent } from '../availability-bar/availability-bar.component';
import { DistancePipe } from '../../pipes/distance.pipe';

@Component({
  selector: 'app-station-card',
  standalone: true,
  imports: [CommonModule, IonicModule, AvailabilityBarComponent, DistancePipe],
  templateUrl: './station-card.component.html',
  styleUrls: ['./station-card.component.scss'],
})
export class StationCardComponent {
  @Input({ required: true }) station!: Station;
  @Input() favourite = false;
  @Input() distanceKm: number | null = null;
  @Input() units: DistanceUnit = 'km';
  @Output() open = new EventEmitter<Station>();
  @Output() favouriteToggle = new EventEmitter<Station>();

  get tone(): string {
    return availabilityTone(this.station);
  }

  get statusLabel(): string {
    return this.station.status === 'in_service' ? 'In Service' : 'Out of Service';
  }

  get availabilityText(): string {
    return availabilityLabel(this.station);
  }

  get bikesLabel(): string {
    return pluralize(this.station.availableBikes, 'bike');
  }

  get docksLabel(): string {
    return pluralize(this.station.availableDocks, 'dock');
  }

  onOpen(): void {
    this.open.emit(this.station);
  }

  onFavourite(event: Event): void {
    event.stopPropagation();
    this.favouriteToggle.emit(this.station);
  }
}
