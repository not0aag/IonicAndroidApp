import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'tabs',
    loadComponent: () => import('./features/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'stations',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/stations/stations.page').then((m) => m.StationsPage),
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/station-detail/station-detail.page').then(
                (m) => m.StationDetailPage
              ),
          },
        ],
      },
      {
        path: 'map',
        loadComponent: () => import('./features/map/map.page').then((m) => m.MapPage),
      },
      {
        path: 'favourites',
        loadComponent: () =>
          import('./features/favourites/favourites.page').then((m) => m.FavouritesPage),
      },
      {
        path: 'settings',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/settings/settings.page').then((m) => m.SettingsPage),
          },
          {
            path: 'device',
            loadComponent: () =>
              import('./features/device-info/device-info.page').then((m) => m.DeviceInfoPage),
          },
        ],
      },
      {
        path: '',
        redirectTo: 'stations',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: 'tabs/stations',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'tabs/stations',
  },
];
