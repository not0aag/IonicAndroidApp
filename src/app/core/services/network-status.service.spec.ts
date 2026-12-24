import { NetworkStatusService } from './network-status.service';

describe('NetworkStatusService', () => {
  it('starts and exposes the current online state', async () => {
    const service = new NetworkStatusService();
    await service.start();
    expect(typeof service.online).toBe('boolean');
    service.ngOnDestroy();
  });
});
