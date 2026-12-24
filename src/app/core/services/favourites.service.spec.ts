import { TestBed } from '@angular/core/testing';
import { FAVOURITES_STORAGE_KEY, FavouritesService } from './favourites.service';
import { StorageService } from './storage.service';

describe('FavouritesService', () => {
  let service: FavouritesService;
  let storage: jasmine.SpyObj<StorageService>;

  beforeEach(async () => {
    storage = jasmine.createSpyObj<StorageService>('StorageService', ['get', 'set', 'remove']);
    storage.get.and.resolveTo(['7000']);
    storage.set.and.resolveTo();
    storage.remove.and.resolveTo();

    TestBed.configureTestingModule({
      providers: [FavouritesService, { provide: StorageService, useValue: storage }],
    });
    service = TestBed.inject(FavouritesService);
    await service.init();
  });

  it('loads persisted favourites', () => {
    expect(service.snapshot).toEqual(['7000']);
    expect(service.isFavourite('7000')).toBeTrue();
  });

  it('toggles and persists favourites', async () => {
    const added = await service.toggle('7001');
    expect(added).toBeTrue();
    expect(service.snapshot).toEqual(['7000', '7001']);
    expect(storage.set).toHaveBeenCalledWith(FAVOURITES_STORAGE_KEY, ['7000', '7001']);

    const removed = await service.toggle('7000');
    expect(removed).toBeFalse();
    expect(service.snapshot).toEqual(['7001']);
  });

  it('removes and clears favourites', async () => {
    await service.remove('7000');
    expect(service.snapshot).toEqual([]);
    await service.toggle('7002');
    await service.clear();
    expect(service.snapshot).toEqual([]);
    expect(storage.remove).toHaveBeenCalled();
  });

  it('survives a simulated restart by reading storage again', async () => {
    storage.get.and.resolveTo(['7001']);
    const restarted = new FavouritesService(storage);
    await restarted.init();
    expect(restarted.snapshot).toEqual(['7001']);
  });
});
