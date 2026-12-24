import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-offline-banner',
  standalone: true,
  imports: [CommonModule, IonicModule],
  template: `
    <div class="offline-banner" *ngIf="message" role="status" aria-live="polite">
      <ion-icon name="cloud-offline-outline" aria-hidden="true"></ion-icon>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [
    `
      .offline-banner {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 12px 0;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(var(--ion-color-warning-rgb), 0.16);
        color: var(--ion-color-warning-shade);
        font-size: 0.9rem;
      }
      ion-icon {
        font-size: 1.2rem;
        flex-shrink: 0;
      }
    `,
  ],
})
export class OfflineBannerComponent {
  @Input() message: string | null = null;
}
