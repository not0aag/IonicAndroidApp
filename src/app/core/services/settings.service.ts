import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppSettings, DEFAULT_SETTINGS } from '../models/station';
import { StorageService } from './storage.service';

export const SETTINGS_STORAGE_KEY = 'bikeshare.settings';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly settingsSubject = new BehaviorSubject<AppSettings>(DEFAULT_SETTINGS);
  private initialized = false;

  readonly settings$: Observable<AppSettings> = this.settingsSubject.asObservable();

  constructor(private readonly storage: StorageService) {}

  get snapshot(): AppSettings {
    return this.settingsSubject.value;
  }

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    this.initialized = true;
    const stored = await this.storage.get<Partial<AppSettings>>(SETTINGS_STORAGE_KEY);
    this.settingsSubject.next({ ...DEFAULT_SETTINGS, ...stored });
  }

  async update(patch: Partial<AppSettings>): Promise<void> {
    const next = { ...this.settingsSubject.value, ...patch };
    this.settingsSubject.next(next);
    await this.storage.set(SETTINGS_STORAGE_KEY, next);
  }
}
