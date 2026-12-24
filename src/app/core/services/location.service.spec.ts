import { LocationService } from './location.service';

describe('LocationService', () => {
  it('stores coordinates from the browser geolocation API', async () => {
    const service = new LocationService();
    spyOn(navigator.geolocation, 'getCurrentPosition').and.callFake((success) => {
      success({
        coords: { latitude: 43.65, longitude: -79.38 },
      } as GeolocationPosition);
    });

    const coords = await service.locate();
    expect(coords).toEqual({ latitude: 43.65, longitude: -79.38 });
    expect(service.permission).toBe('granted');
  });

  it('records a denied permission', async () => {
    const service = new LocationService();
    spyOn(navigator.geolocation, 'getCurrentPosition').and.callFake((_success, error) => {
      error?.({
        code: 1,
        PERMISSION_DENIED: 1,
        POSITION_UNAVAILABLE: 2,
        TIMEOUT: 3,
        message: 'denied',
      } as GeolocationPositionError);
    });

    const coords = await service.locate();
    expect(coords).toBeNull();
    expect(service.permission).toBe('denied');
  });
});
