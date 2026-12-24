import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  bicycle,
  bicycleOutline,
  cloudOfflineOutline,
  locate,
  map,
  navigate,
  phonePortraitOutline,
  refresh,
  searchOutline,
  settings,
  shareSocial,
  star,
  starOutline,
} from 'ionicons/icons';

export function registerAppIcons(): void {
  addIcons({
    'alert-circle-outline': alertCircleOutline,
    bicycle,
    'bicycle-outline': bicycleOutline,
    'cloud-offline-outline': cloudOfflineOutline,
    locate,
    map,
    navigate,
    'phone-portrait-outline': phonePortraitOutline,
    refresh,
    'search-outline': searchOutline,
    settings,
    'share-social': shareSocial,
    star,
    'star-outline': starOutline,
  });
}
