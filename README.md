# Bike Share Toronto

A showcase Ionic 8 + Angular 19 + Capacitor 7 app for finding Bike Share Toronto stations, checking live bike and dock availability, and getting directions.

The original coursework app loaded a static JSON snapshot into a dropdown. This version keeps the same Toronto bike-share purpose and upgrades it into a live, offline-capable mobile experience.

## Features

- Live station availability from the public Bike Share Toronto GBFS feeds
- Offline cache with a timestamped banner, then a bundled snapshot fallback
- Searchable, filterable, sortable station list with pull-to-refresh
- Favourites that persist across restarts
- Leaflet map with availability-coloured markers and clustering
- Deep-linkable station details at `/tabs/stations/:id`
- Directions, share, and favourite actions
- System / Light / Dark theme that persists
- Device, network, and battery diagnostics on a Settings subpage
- Capacitor native APIs instead of Cordova plugins

## Screenshots

Placeholder frames for store or README captures:

| Stations | Map | Detail | Dark mode |
| --- | --- | --- | --- |
| _Stations list_ | _Map tab_ | _Station detail_ | _Dark theme_ |

## Architecture

```mermaid
flowchart TD
  UI[Stations / Map / Favourites / Settings] --> StationsService
  UI --> FavouritesService
  UI --> ThemeService
  StationsService --> GBFS[Bike Share Toronto GBFS]
  StationsService --> Cache[Capacitor Preferences]
  StationsService --> Seed[Bundled bikeshare.json]
  FavouritesService --> Cache
  ThemeService --> Cache
  StationsService --> Network[Capacitor Network]
```

Standalone Angular pages live under `src/app/features`. Shared UI is in `src/app/shared`. Typed models, HTTP, persistence, and native wrappers live in `src/app/core`.

## Data source

Live data comes from Bike Share Toronto's GBFS feeds:

- Discovery: `https://toronto.publicbikesystem.net/customer/gbfs/v2/gbfs.json`
- `station_information` and `station_status`, joined by `station_id`

Please attribute Bike Share Toronto / the City of Toronto open data feeds when reusing this data. Map tiles are © OpenStreetMap contributors.

When the device is offline or the live feed fails, the app serves the last cached station set and shows `Offline: showing data from <time>`. If no cache exists, it loads `src/assets/bikeshare.json`.

## Prerequisites

- Node.js 22 LTS
- npm 10+
- Chrome or Chromium for unit tests
- Android Studio and a JDK if you want to run the native Android project

## Setup

```bash
npm ci
npm start
```

The web app runs at `http://localhost:4200`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm start` | Serve the app locally |
| `npm run build` | Development/default Angular build |
| `npm run build:prod` | Production build into `www/` |
| `npm test` | Karma/Jasmine in watch mode |
| `npm run test:ci` | Headless unit tests with coverage |
| `npm run lint` | ESLint for TypeScript and templates |
| `npm run typecheck` | Production build, which typechecks the app |
| `npm run android:sync` | Build web assets into the Capacitor Android project |
| `npm run android:open` | Open the Android project in Android Studio |
| `npm run android:build` | Assemble a debug APK |

## Run on Android

```bash
npm run build:prod
npm run android:sync
npm run android:open
```

Then run the app on an emulator or device from Android Studio. Location permission is requested when you use **Locate me** or distance sorting.

## Theming

Open **Settings** and choose System, Light, or Dark. The choice is stored in Capacitor Preferences and applied with Ionic's `ion-palette-dark` class. Brand colours live in `src/theme/variables.scss`.

## Testing

```bash
npm run lint
npm run test:ci
npm run build:prod
```

Unit tests cover GBFS joining, cache/bundled fallbacks, favourites persistence, filters/sort, theme application, and the stations page search flow.

## Project structure

```
src/app/core        models, services, interceptors, utilities
src/app/features    stations, map, detail, favourites, settings
src/app/shared      cards, pipes, banners
src/assets          bundled station snapshot and icons
android/            Capacitor Android project
```

## Roadmap

- Optional trip planner between two stations
- Home-screen widgets for favourite stations
- iOS Capacitor target
- End-to-end Playwright smoke tests in CI
