import { joinGbfsStations, normalizeBundledStations } from './gbfs';

describe('GBFS mapping', () => {
  it('joins station information and status by station_id', () => {
    const stations = joinGbfsStations(
      [
        {
          station_id: '7000',
          name: ' Fort York ',
          lat: 43.64,
          lon: -79.39,
          capacity: 20,
          address: 'Fort York Blvd',
        },
      ],
      [
        {
          station_id: '7000',
          num_bikes_available: 6,
          num_docks_available: 14,
          is_installed: true,
          is_renting: true,
          is_returning: true,
          last_reported: 123,
          status: 'IN_SERVICE',
        },
      ]
    );

    expect(stations.length).toBe(1);
    expect(stations[0].id).toBe('7000');
    expect(stations[0].name).toBe('Fort York');
    expect(stations[0].availableBikes).toBe(6);
    expect(stations[0].availableDocks).toBe(14);
    expect(stations[0].status).toBe('in_service');
    expect(stations[0].address).toBe('Fort York Blvd');
  });

  it('marks stations out of service when renting is disabled', () => {
    const stations = joinGbfsStations(
      [{ station_id: '1', name: 'Closed', lat: 43.6, lon: -79.3, capacity: 10 }],
      [
        {
          station_id: '1',
          num_bikes_available: 2,
          num_docks_available: 8,
          is_installed: 1,
          is_renting: 0,
        },
      ]
    );

    expect(stations[0].status).toBe('out_of_service');
  });

  it('normalizes the bundled snapshot to the Station model', () => {
    const stations = normalizeBundledStations([
      {
        id: 1,
        stationName: 'Jarvis St / Carleton St',
        availableDocks: 8,
        totalDocks: 15,
        latitude: 43.66207,
        longitude: -79.37617,
        statusValue: 'In Service',
        statusKey: 1,
        availableBikes: 7,
        city: 'Toronto',
      },
    ]);

    expect(stations[0]).toEqual(
      jasmine.objectContaining({
        id: '1',
        name: 'Jarvis St / Carleton St',
        capacity: 15,
        availableBikes: 7,
        status: 'in_service',
      })
    );
  });
});
