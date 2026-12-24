import { Injectable, OnDestroy } from '@angular/core';
import { Device } from '@capacitor/device';
import { Network } from '@capacitor/network';
import { BehaviorSubject, Observable } from 'rxjs';

export interface DeviceInfoView {
  model: string;
  platform: string;
  osVersion: string;
  manufacturer: string;
  isVirtual: boolean;
}

export interface BatteryInfoView {
  supported: boolean;
  level: number | null;
  charging: boolean | null;
}

interface BatteryManagerLike {
  level: number;
  charging: boolean;
  addEventListener: (type: 'levelchange' | 'chargingchange', listener: () => void) => void;
  removeEventListener: (type: 'levelchange' | 'chargingchange', listener: () => void) => void;
}

@Injectable({ providedIn: 'root' })
export class DeviceDiagnosticsService implements OnDestroy {
  private readonly deviceSubject = new BehaviorSubject<DeviceInfoView | null>(null);
  private readonly networkSubject = new BehaviorSubject<string>('unknown');
  private readonly batterySubject = new BehaviorSubject<BatteryInfoView>({
    supported: false,
    level: null,
    charging: null,
  });
  private battery: BatteryManagerLike | null = null;
  private networkHandle: { remove: () => Promise<void> } | null = null;

  readonly device$: Observable<DeviceInfoView | null> = this.deviceSubject.asObservable();
  readonly networkType$: Observable<string> = this.networkSubject.asObservable();
  readonly battery$: Observable<BatteryInfoView> = this.batterySubject.asObservable();

  async start(): Promise<void> {
    await Promise.all([this.loadDevice(), this.loadNetwork(), this.loadBattery()]);
  }

  ngOnDestroy(): void {
    void this.networkHandle?.remove();
    this.battery?.removeEventListener('levelchange', this.onBatteryChange);
    this.battery?.removeEventListener('chargingchange', this.onBatteryChange);
  }

  private async loadDevice(): Promise<void> {
    try {
      const info = await Device.getInfo();
      this.deviceSubject.next({
        model: info.model || 'Unknown',
        platform: info.platform || 'Unknown',
        osVersion: info.osVersion || 'Unknown',
        manufacturer: info.manufacturer || 'Unknown',
        isVirtual: info.isVirtual,
      });
    } catch {
      this.deviceSubject.next({
        model: 'Browser',
        platform: 'web',
        osVersion: navigator.userAgent,
        manufacturer: 'Unknown',
        isVirtual: false,
      });
    }
  }

  private async loadNetwork(): Promise<void> {
    try {
      const status = await Network.getStatus();
      this.networkSubject.next(status.connected ? status.connectionType : 'none');
      this.networkHandle = await Network.addListener('networkStatusChange', (next) => {
        this.networkSubject.next(next.connected ? next.connectionType : 'none');
      });
    } catch {
      this.networkSubject.next(navigator.onLine ? 'unknown' : 'none');
    }
  }

  private async loadBattery(): Promise<void> {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
    if (typeof nav.getBattery !== 'function') {
      this.batterySubject.next({ supported: false, level: null, charging: null });
      return;
    }

    try {
      this.battery = await nav.getBattery();
      this.publishBattery();
      this.battery.addEventListener('levelchange', this.onBatteryChange);
      this.battery.addEventListener('chargingchange', this.onBatteryChange);
    } catch {
      this.batterySubject.next({ supported: false, level: null, charging: null });
    }
  }

  private readonly onBatteryChange = (): void => {
    this.publishBattery();
  };

  private publishBattery(): void {
    if (!this.battery) {
      return;
    }
    this.batterySubject.next({
      supported: true,
      level: Math.round(this.battery.level * 100),
      charging: this.battery.charging,
    });
  }
}
