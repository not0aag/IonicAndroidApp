import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { environment } from '../../../environments/environment';
import { AppSettings, DistanceUnit, ThemePreference } from '../../core/models/station';
import { FavouritesService } from '../../core/services/favourites.service';
import { SettingsService } from '../../core/services/settings.service';
import { StationsService } from '../../core/services/stations.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterLink],
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  settings: AppSettings = this.settingsService.snapshot;
  readonly version = environment.appVersion;

  constructor(
    private readonly settingsService: SettingsService,
    private readonly theme: ThemeService,
    private readonly stations: StationsService,
    private readonly favourites: FavouritesService,
    private readonly toast: ToastService
  ) {}

  ngOnInit(): void {
    this.settingsService.settings$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((settings) => {
        this.settings = settings;
      });
  }

  async onTheme(value: string | number | undefined): Promise<void> {
    if (value === 'system' || value === 'light' || value === 'dark') {
      await this.theme.setTheme(value as ThemePreference);
    }
  }

  async onUnits(value: string | number | undefined): Promise<void> {
    if (value === 'km' || value === 'mi') {
      await this.settingsService.update({ units: value as DistanceUnit });
    }
  }

  async onAutoRefresh(enabled: boolean): Promise<void> {
    await this.settingsService.update({ autoRefresh: enabled });
  }

  async clearCache(): Promise<void> {
    await this.stations.clearCache();
    await this.toast.show('Cached station data cleared', 'success');
  }

  async clearFavourites(): Promise<void> {
    await this.favourites.clear();
    await this.toast.show('Favourites cleared', 'success');
  }
}
