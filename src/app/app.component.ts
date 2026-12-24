import { Component, OnInit } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { registerAppIcons } from './core/icons';
import { FavouritesService } from './core/services/favourites.service';
import { StationsService } from './core/services/stations.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet],
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent implements OnInit {
  constructor(
    private readonly theme: ThemeService,
    private readonly favourites: FavouritesService,
    private readonly stations: StationsService
  ) {
    registerAppIcons();
  }

  async ngOnInit(): Promise<void> {
    await this.theme.init();
    await this.favourites.init();
    await this.stations.start();
  }
}
