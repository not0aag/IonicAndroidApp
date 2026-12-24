import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Station } from '../../../core/models/station';
import { occupancyRatio } from '../../../core/utils/availability';
import { pluralize } from '../../../core/utils/pluralize';

@Component({
  selector: 'app-availability-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="bar"
      role="img"
      [attr.aria-label]="bikeLabel + ' and ' + dockLabel + ' available'"
    >
      <span class="bikes" [style.width.%]="bikePercent"></span>
      <span class="docks" [style.width.%]="dockPercent"></span>
    </div>
    <div class="legend" *ngIf="showLegend">
      <span>{{ bikeLabel }}</span>
      <span>{{ dockLabel }}</span>
    </div>
  `,
  styles: [
    `
      .bar {
        display: flex;
        height: 10px;
        overflow: hidden;
        border-radius: 999px;
        background: var(--ion-color-step-150, #e6e6e6);
      }
      .bikes {
        background: var(--bikeshare-available);
      }
      .docks {
        background: var(--bikeshare-docks);
      }
      .legend {
        display: flex;
        justify-content: space-between;
        margin-top: 6px;
        font-size: 0.8rem;
        color: var(--ion-color-medium);
      }
    `,
  ],
})
export class AvailabilityBarComponent {
  @Input({ required: true }) station!: Station;
  @Input() showLegend = false;

  get bikeLabel(): string {
    return pluralize(this.station.availableBikes, 'bike');
  }

  get dockLabel(): string {
    return pluralize(this.station.availableDocks, 'dock');
  }

  get bikePercent(): number {
    return occupancyRatio(this.station) * 100;
  }

  get dockPercent(): number {
    if (this.station.capacity <= 0) {
      return 0;
    }
    return Math.min(100, (this.station.availableDocks / this.station.capacity) * 100);
  }
}
