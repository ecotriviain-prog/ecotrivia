import { DEFAULT_STORE_SETTINGS, StoreSettings } from '@ecotrivia/shared-utility';
import { settingsApi } from '@/services';
import { invalidateQueries, useQuery } from './useQuery';

const KEY = 'store-settings';

/** Call after the admin saves settings so the store follows without a reload. */
export const invalidateStoreSettings = () => invalidateQueries(KEY);

/**
 * What the store offers right now; `undefined` while loading (show no promises until known).
 * If it can't be loaded, the defaults (no promises) are used and the next page tries again.
 */
export function useStoreSettings(): StoreSettings | undefined {
  const { data, error } = useQuery(KEY, settingsApi.get);
  return data ?? (error ? DEFAULT_STORE_SETTINGS : undefined);
}

/** "1 working day", "same day" … for promise copy. */
export const dispatchText = (days: number) =>
  days === 0 ? 'the same day' : `${days} working day${days === 1 ? '' : 's'}`;
