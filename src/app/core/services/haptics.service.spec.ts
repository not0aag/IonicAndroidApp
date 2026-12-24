import { HapticsService } from './haptics.service';

describe('HapticsService', () => {
  it('does not throw when haptics are unavailable', async () => {
    const service = new HapticsService();
    await expectAsync(service.tap()).toBeResolved();
  });
});
