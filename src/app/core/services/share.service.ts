import { Injectable } from '@angular/core';
import { Share } from '@capacitor/share';
import { Station } from '../models/station';
import { shareText } from '../utils/maps';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class ShareService {
  constructor(private readonly toast: ToastService) {}

  async shareStation(station: Station): Promise<void> {
    const text = shareText(station);
    try {
      await Share.share({
        title: station.name,
        text,
        dialogTitle: 'Share station',
      });
      return;
    } catch {
      // Fall through to web share / clipboard.
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: station.name, text });
        return;
      } catch {
        // User cancelled or share failed.
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      await this.toast.show('Station details copied to the clipboard', 'success');
    } catch {
      await this.toast.show('Sharing is not available on this device', 'warning');
    }
  }
}
