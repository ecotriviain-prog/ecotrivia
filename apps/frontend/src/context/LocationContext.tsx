import { GeoPlace, PIN_PATTERN } from '@ecotrivia/shared-utility';
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { geoApi } from '@/services';

const PLACE_KEY = 'ecotrivia:location';
/** Shared with the product page's delivery estimate, which reads it as its starting PIN. */
const PIN_KEY = 'ecotrivia:pin';
/** Set once the first-visit "turn on location" sheet has been shown, so it never nags again. */
const ASKED_KEY = 'ecotrivia:location-asked';

export type LocateStatus = 'idle' | 'locating' | 'denied' | 'failed';

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* Private mode: just not remembered. */ }
};

function savedPlace(): GeoPlace | null {
  try {
    const p = JSON.parse(read(PLACE_KEY) ?? 'null') as GeoPlace | null;
    return p && typeof p === 'object' ? p : null;
  } catch {
    return null;
  }
}

/** The phone's position, as a promise; rejects with the browser's error (code 1 = refused). */
const position = () =>
  new Promise<GeolocationPosition>((resolve, reject) => {
    if (!navigator.geolocation) return reject(Object.assign(new Error('unsupported'), { code: 2 }));
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 15_000, maximumAge: 10 * 60_000 });
  });

interface LocationContextValue {
  /** Where the shopper wants things delivered, if they've told us. */
  place: GeoPlace | null;
  status: LocateStatus;
  /** Asks the browser for the location (it shows its own permission prompt the first time). */
  locate: () => Promise<boolean>;
  /** Uses a typed PIN code; throws when it isn't a valid one. */
  choosePin: (pin: string) => Promise<void>;
  sheetOpen: boolean;
  /** `welcome`: the first-visit wording ("Allow location access"). */
  welcome: boolean;
  openLocation: (welcome?: boolean) => void;
  closeLocation: () => void;
  /** True until the first-visit sheet has been shown once on this device. */
  shouldAsk: () => boolean;
}

const LocationContext = createContext<LocationContextValue | null>(null);

/** The "Delivering to" place for the phone header, the location sheet and checkout's PIN. */
export function LocationProvider({ children }: { children: ReactNode }) {
  const [place, setPlace] = useState<GeoPlace | null>(savedPlace);
  const [status, setStatus] = useState<LocateStatus>('idle');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [welcome, setWelcome] = useState(false);

  const save = useCallback((p: GeoPlace) => {
    setPlace(p);
    write(PLACE_KEY, JSON.stringify(p));
    if (p.postalCode) write(PIN_KEY, p.postalCode);
  }, []);

  const locate = useCallback(async () => {
    setStatus('locating');
    try {
      const { coords } = await position();
      save(await geoApi.reverse(coords.latitude, coords.longitude));
      setStatus('idle');
      return true;
    } catch (e) {
      setStatus((e as GeolocationPositionError).code === 1 ? 'denied' : 'failed');
      return false;
    }
  }, [save]);

  const choosePin = useCallback(async (pin: string) => {
    if (!PIN_PATTERN.test(pin)) throw new Error('Enter a 6-digit PIN code');
    // The PIN alone is enough; the town is a nicety.
    save(await geoApi.pin(pin).catch(() => ({ postalCode: pin })));
  }, [save]);

  const openLocation = useCallback((w = false) => {
    setWelcome(w);
    setStatus((s) => (s === 'locating' ? s : 'idle'));
    setSheetOpen(true);
    if (w) write(ASKED_KEY, '1');
  }, []);
  const closeLocation = useCallback(() => setSheetOpen(false), []);
  const shouldAsk = useCallback(() => !read(ASKED_KEY) && !read(PLACE_KEY), []);

  const value = useMemo(
    () => ({ place, status, locate, choosePin, sheetOpen, welcome, openLocation, closeLocation, shouldAsk }),
    [place, status, locate, choosePin, sheetOpen, welcome, openLocation, closeLocation, shouldAsk],
  );
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useDeliveryLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useDeliveryLocation must be used inside <LocationProvider>');
  return ctx;
}

/** "Gachibowli, Hyderabad 500032"; undefined when nothing is known. */
export function placeLine(p: GeoPlace | null): string | undefined {
  if (!p) return undefined;
  const where = [p.area, p.city].filter(Boolean).join(', ');
  return [where, p.postalCode].filter(Boolean).join(' ') || undefined;
}
