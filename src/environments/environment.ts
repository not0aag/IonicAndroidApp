export const environment = {
  production: false,
  appName: 'Bike Share Toronto',
  appVersion: '1.0.0',
  gbfs: {
    stationInformationUrl:
      'https://toronto.publicbikesystem.net/customer/gbfs/v2/en/station_information',
    stationStatusUrl:
      'https://toronto.publicbikesystem.net/customer/gbfs/v2/en/station_status',
  },
  bundledStationsUrl: 'assets/bikeshare.json',
  refreshIntervalMs: 60_000,
  httpTimeoutMs: 15_000,
};
