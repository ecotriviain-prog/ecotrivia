import type { AdminStoreSettings, StoreSettings } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: which optional offers (gift notes, …) are switched on. */
export const settingsApi = {
  get: () => http<StoreSettings>('/settings'),
};

export const adminSettingsApi = {
  get: () => http<AdminStoreSettings>('/admin/settings'),
  update: (input: StoreSettings) => http<AdminStoreSettings>('/admin/settings', 'PUT', input),
};
