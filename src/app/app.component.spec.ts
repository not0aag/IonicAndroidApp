import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { AppComponent } from './app.component';
import { FavouritesService } from './core/services/favourites.service';
import { StationsService } from './core/services/stations.service';
import { ThemeService } from './core/services/theme.service';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideIonicAngular(),
        { provide: ThemeService, useValue: { init: () => Promise.resolve() } },
        { provide: FavouritesService, useValue: { init: () => Promise.resolve() } },
        { provide: StationsService, useValue: { start: () => Promise.resolve() } },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
