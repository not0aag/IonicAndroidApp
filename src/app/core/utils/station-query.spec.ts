import { makeStation } from '../testing/station.fixture';
import { filterAndSortStations } from './station-query';

describe('filterAndSortStations', () => {
  const stations = [
    makeStation({ id: '1', name: 'King St', address: 'King Street', availableBikes: 2, availableDocks: 10 }),
    makeStation({ id: '2', name: 'Queen St', address: 'Queen Street', availableBikes: 9, availableDocks: 1 }),
    makeStation({
      id: '3',
      name: 'Closed Dock',
      availableBikes: 4,
      availableDocks: 4,
      status: 'out_of_service',
      isRenting: false,
    }),
  ];

  it('filters by search text', () => {
    const result = filterAndSortStations(stations, {
      search: 'queen',
      filter: 'all',
      sort: 'name',
      favouriteIds: new Set(),
      origin: null,
    });
    expect(result.map((station) => station.id)).toEqual(['2']);
  });

  it('filters stations that have bikes and are in service', () => {
    const result = filterAndSortStations(stations, {
      search: '',
      filter: 'bikes',
      sort: 'bikes',
      favouriteIds: new Set(),
      origin: null,
    });
    expect(result.map((station) => station.id)).toEqual(['2', '1']);
  });

  it('filters favourites', () => {
    const result = filterAndSortStations(stations, {
      search: '',
      filter: 'favourites',
      sort: 'name',
      favouriteIds: new Set(['3']),
      origin: null,
    });
    expect(result.map((station) => station.id)).toEqual(['3']);
  });

  it('sorts by distance when an origin is available', () => {
    const result = filterAndSortStations(
      [
        makeStation({ id: 'far', name: 'Far', latitude: 43.8, longitude: -79.4 }),
        makeStation({ id: 'near', name: 'Near', latitude: 43.65, longitude: -79.38 }),
      ],
      {
        search: '',
        filter: 'all',
        sort: 'distance',
        favouriteIds: new Set(),
        origin: { latitude: 43.65, longitude: -79.38 },
      }
    );
    expect(result.map((station) => station.id)).toEqual(['near', 'far']);
  });
});
