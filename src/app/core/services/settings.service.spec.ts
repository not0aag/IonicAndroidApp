import { TestBed } from '@angular/core/testing';
import { SETTINGS_STORAGE_KEY, SettingsService } from './settings.service';
import { StorageService } from './storage.service';

describe('SettingsService', () => {
  it('loads stored settings and persists updates', async () => {
    const storage = jasmine.createSpyObj<StorageService>('StorageService', ['get', 'set']);
    storage.get.and.resolveTo({ theme: 'dark', units: 'mi', autoRefresh: false });
    storage.set.and.resolveTo();

    TestBed.configureTestingModule({
      providers: [SettingsService, { provide: StorageService, useValue: storage }],
    });

    const service = TestBed.inject(SettingsService);
    await service.init();
    expect(service.snapshot.theme).toBe('dark');
    expect(service.snapshot.units).toBe('mi');

    await service.update({ autoRefresh: true });
    expect(storage.set).toHaveBeenCalledWith(
      SETTINGS_STORAGE_KEY,
      jasmine.objectContaining({ autoRefresh: true, theme: 'dark' })
    );
  });
});
