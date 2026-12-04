import { DEFAULT_STORE_SETTINGS, StoreSettings } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { settingsApi } from '@/services';

let cache: Promise<StoreSettings> | undefined;

const load = () => {
  cache ??= settingsApi.get().catch(() => {
    cache = undefined; // retry next time; meanwhile promise nothing extra
    return DEFAULT_STORE_SETTINGS;
  });
  return cache;
};

/** Call after the admin saves settings so the store follows without a reload. */
export const invalidateStoreSettings = () => {
  cache = undefined;
};

/** What the store offers right now; `undefined` while loading (show no promises until known). */
export function useStoreSettings(): StoreSettings | undefined {
  const [settings, setSettings] = useState<StoreSettings>();
  useEffect(() => {
    let active = true;
    load().then((s) => active && setSettings(s));
    return () => {
      active = false;
    };
  }, []);
  return settings;
}

/** "1 working day", "same day" … for promise copy. */
export const dispatchText = (days: number) =>
  days === 0 ? 'the same day' : `${days} working day${days === 1 ? '' : 's'}`;
