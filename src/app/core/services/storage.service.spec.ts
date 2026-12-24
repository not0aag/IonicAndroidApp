import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    service = new StorageService();
    localStorage.clear();
  });

  it('round-trips JSON values', async () => {
    await service.set('demo', { ok: true, count: 2 });
    await expectAsync(service.get<{ ok: boolean; count: number }>('demo')).toBeResolvedTo({
      ok: true,
      count: 2,
    });
  });

  it('returns null for missing or invalid JSON', async () => {
    await expectAsync(service.get('missing')).toBeResolvedTo(null);
    localStorage.setItem('broken', '{');
    await expectAsync(service.get('broken')).toBeResolvedTo(null);
  });

  it('removes and clears keys', async () => {
    await service.set('a', 1);
    await service.set('b', 2);
    await service.remove('a');
    await expectAsync(service.get('a')).toBeResolvedTo(null);
    await service.clear(['b']);
    await expectAsync(service.get('b')).toBeResolvedTo(null);
  });
});
