import type { ShippingAddress } from './order';

/** Most delivery addresses one shopper can keep. */
export const ADDRESS_MAX = 10;
/** Suggested names for an address; any short name is allowed. */
export const ADDRESS_LABELS = ['Home', 'Work', 'Other'] as const;
export const ADDRESS_LABEL_MAX = 30;

/** A delivery address saved to the shopper's account (India only, so no country). */
export interface SavedAddress extends Omit<ShippingAddress, 'country'> {
  id: string;
  /** "Home", "Work" or the shopper's own name for it. */
  label?: string;
  /** Checkout starts with this one. Exactly one address is the default while any exist. */
  isDefault: boolean;
}

export interface AddressInput extends Omit<ShippingAddress, 'country'> {
  label?: string;
  /** Make this the default (the first address always is). */
  isDefault?: boolean;
}

/** A saved address as the order form takes it. */
export const toShippingAddress = (a: Omit<SavedAddress, 'id' | 'isDefault' | 'label'>): ShippingAddress => ({
  fullName: a.fullName,
  phone: a.phone,
  line1: a.line1,
  line2: a.line2,
  city: a.city,
  state: a.state,
  postalCode: a.postalCode,
  country: 'India',
});

/** Same place and person (ignores case and spacing), so checkout doesn't save a copy. */
export const sameAddress = (a: Omit<ShippingAddress, 'country'>, b: Omit<ShippingAddress, 'country'>) => {
  const norm = (s?: string) => (s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
  return (['fullName', 'phone', 'line1', 'line2', 'city', 'state', 'postalCode'] as const).every((k) => norm(a[k]) === norm(b[k]));
};
