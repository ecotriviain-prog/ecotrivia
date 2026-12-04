import type { AdminStoreSettings, StoreSettings, StoreSettingsInput } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Storefront: which optional offers (gift notes, …) are switched on. */
export const settingsApi = {
  get: () => http<StoreSettings>('/settings'),
};

export const adminSettingsApi = {
  get: () => http<AdminStoreSettings>('/admin/settings'),
  update: (input: StoreSettingsInput) => http<AdminStoreSettings>('/admin/settings', 'PUT', input),
};
