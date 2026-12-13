import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import type { GeoPlace } from '@ecotrivia/shared-utility';

/** OpenStreetMap's free address lookup: one request a second, and it asks callers to name themselves. */
const NOMINATIM = 'https://nominatim.openstreetmap.org';
const USER_AGENT = 'EcoTrivia-store/1.0 (+https://ecotrivia.in)';
const MIN_GAP_MS = 1100;
const CACHE_MAX = 5000;
const CACHE_MS = 7 * 24 * 60 * 60_000;

interface NominatimAddress {
  neighbourhood?: string; suburb?: string; quarter?: string; city_district?: string; village?: string; town?: string;
  city?: string; county?: string; state_district?: string; state?: string; postcode?: string;
}

/**
 * Turns a phone's location (or a typed PIN code) into "area, city, PIN" for the "Delivering to" line.
 * Points are rounded to about 100 m before they leave the server, and answers are remembered, so
 * shoppers near each other share one lookup and the street-level position is never sent on.
 */
@Injectable()
export class GeoService {
  private readonly log = new Logger(GeoService.name);
  private readonly cache = new Map<string, { place: GeoPlace; at: number }>();
  private queue: Promise<unknown> = Promise.resolve();
  private lastCall = 0;

  reverse(lat: number, lng: number): Promise<GeoPlace> {
    const at = `lat=${lat.toFixed(3)}&lon=${lng.toFixed(3)}`;
    return this.remembered(at, () => this.lookup(`/reverse?format=jsonv2&addressdetails=1&zoom=16&${at}`));
  }

  /** The town for a typed PIN code (its PIN is kept even when the map doesn't know it). */
  async pin(pin: string): Promise<GeoPlace> {
    const place = await this.remembered(`pin=${pin}`, () =>
      this.lookup(`/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=in&postalcode=${pin}`),
    ).catch(() => ({}) as GeoPlace);
    return { ...place, postalCode: pin };
  }

  private async remembered(key: string, find: () => Promise<GeoPlace>): Promise<GeoPlace> {
    const hit = this.cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.place;
    const place = await this.inTurn(find);
    if (this.cache.size >= CACHE_MAX) this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(key, { place, at: Date.now() });
    return place;
  }

  /** One lookup at a time, at least a second apart (the service's rule). */
  private inTurn<T>(job: () => Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const wait = this.lastCall + MIN_GAP_MS - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      this.lastCall = Date.now();
      return job();
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async lookup(path: string): Promise<GeoPlace> {
    try {
      const res = await fetch(NOMINATIM + path, {
        headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'en' },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const body = (await res.json()) as { address?: NominatimAddress } | { address?: NominatimAddress }[];
      return toPlace((Array.isArray(body) ? body[0]?.address : body.address) ?? {});
    } catch (e) {
      this.log.warn(`Address lookup failed: ${(e as Error).message}`);
      throw new ServiceUnavailableException("Couldn't find an address for your location. Enter your PIN code instead.");
    }
  }
}

export function toPlace(a: NominatimAddress): GeoPlace {
  const city = a.city ?? a.town ?? a.state_district ?? a.county ?? a.village;
  // Municipal wards read badly on a phone: "Ward 105 Gachibowli" → "Gachibowli".
  const area = [a.neighbourhood, a.suburb, a.quarter, a.city_district, a.village]
    .map((x) => x?.replace(/^ward\s*(no\.?\s*)?\d+\s*[-,:]?\s*/i, '').trim())
    .find((x) => x && x !== city);
  const pin = a.postcode?.replace(/\s/g, '');
  return {
    area,
    city,
    state: a.state,
    postalCode: pin && /^[1-9][0-9]{5}$/.test(pin) ? pin : undefined,
  };
}
