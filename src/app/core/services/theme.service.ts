import { Injectable } from '@angular/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ThemePreference } from '../models/station';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private media: MediaQueryList | null = null;
  private initialized = false;

  constructor(private readonly settings: SettingsService) {}

  async init(): Promise<void> {
    if (this.initialized) {
      this.apply(this.settings.snapshot.theme);
      return;
    }
    this.initialized = true;
    await this.settings.init();
    this.media = window.matchMedia('(prefers-color-scheme: dark)');
    this.media.addEventListener('change', this.onSystemChange);
    this.settings.settings$.subscribe((settings) => this.apply(settings.theme));
  }

  async setTheme(theme: ThemePreference): Promise<void> {
    await this.settings.update({ theme });
  }

  apply(theme: ThemePreference): void {
    const dark = this.isDark(theme);
    document.documentElement.classList.toggle('ion-palette-dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    void this.syncStatusBar(dark);
  }

  isDark(theme: ThemePreference = this.settings.snapshot.theme): boolean {
    if (theme === 'dark') {
      return true;
    }
    if (theme === 'light') {
      return false;
    }
    return this.media?.matches ?? window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private readonly onSystemChange = (): void => {
    if (this.settings.snapshot.theme === 'system') {
      this.apply('system');
    }
  };

  private async syncStatusBar(dark: boolean): Promise<void> {
    try {
      await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light });
    } catch {
      // Status bar APIs are native-only.
    }
  }
}
