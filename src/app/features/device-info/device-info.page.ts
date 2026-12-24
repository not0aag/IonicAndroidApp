import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonicModule } from '@ionic/angular';
import {
  BatteryInfoView,
  DeviceDiagnosticsService,
  DeviceInfoView,
} from '../../core/services/device-diagnostics.service';

@Component({
  selector: 'app-device-info',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './device-info.page.html',
  styleUrls: ['./device-info.page.scss'],
})
export class DeviceInfoPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  device: DeviceInfoView | null = null;
  networkType = 'unknown';
  battery: BatteryInfoView = { supported: false, level: null, charging: null };

  constructor(private readonly diagnostics: DeviceDiagnosticsService) {}

  async ngOnInit(): Promise<void> {
    this.diagnostics.device$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((device) => {
      this.device = device;
    });
    this.diagnostics.networkType$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((type) => {
      this.networkType = type;
    });
    this.diagnostics.battery$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((battery) => {
      this.battery = battery;
    });
    await this.diagnostics.start();
  }
}
