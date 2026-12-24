import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { AppSettings, DEFAULT_SETTINGS } from '../models/station';
import { SettingsService } from './settings.service';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let theme: ThemeService;
  let settings$: BehaviorSubject<AppSettings>;
  let settings: {
    snapshot: AppSettings;
    settings$: BehaviorSubject<AppSettings>;
    init: jasmine.Spy;
    update: jasmine.Spy;
  };

  beforeEach(() => {
    document.documentElement.classList.remove('ion-palette-dark');
    settings$ = new BehaviorSubject<AppSettings>({ ...DEFAULT_SETTINGS, theme: 'light' });
    settings = {
      snapshot: settings$.value,
      settings$,
      init: jasmine.createSpy('init').and.resolveTo(),
      update: jasmine.createSpy('update').and.callFake(async (patch: Partial<AppSettings>) => {
        const next = { ...settings$.value, ...patch };
        settings.snapshot = next;
        settings$.next(next);
      }),
    };

    TestBed.configureTestingModule({
      providers: [ThemeService, { provide: SettingsService, useValue: settings }],
    });
    theme = TestBed.inject(ThemeService);
  });

  it('applies the dark palette class', () => {
    theme.apply('dark');
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBeTrue();
    theme.apply('light');
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBeFalse();
  });

  it('persists theme changes through settings', async () => {
    await theme.init();
    await theme.setTheme('dark');
    expect(settings.update).toHaveBeenCalledWith({ theme: 'dark' });
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBeTrue();
  });
});
