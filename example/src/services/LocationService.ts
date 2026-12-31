import { LocationManager } from '@maplibre/maplibre-react-native';

import { navigationService } from './NavigationService';

const POLL_MS = 3000;

let timer: ReturnType<typeof setInterval> | null = null;

async function poll(): Promise<void> {
  const position = await LocationManager.getCurrentPosition();
  // stop() có thể được gọi trong lúc chờ native trả lời.
  if (!position || timer === null) return;
  navigationService.updateLocation({
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  });
}

// React Native không còn navigator.geolocation, nên lấy vị trí qua MapLibre.
export const LocationService = {
  start(): void {
    if (timer !== null) return;
    timer = setInterval(poll, POLL_MS);
    LocationManager.requestPermissions().then((granted) => {
      if (granted) poll();
      else LocationService.stop();
    });
  },

  stop(): void {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  },
};
