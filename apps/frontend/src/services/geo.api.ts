import type { GeoPlace } from '@ecotrivia/shared-utility';
import { http } from './http';

/** "Delivering to": an address for the phone's location, or the town for a PIN code. */
export const geoApi = {
  reverse: (lat: number, lng: number) => http<GeoPlace>(`/geo/reverse?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}`),
  pin: (pin: string) => http<GeoPlace>(`/geo/pin/${encodeURIComponent(pin)}`),
};
