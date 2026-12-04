import { CartItem, CartTotals } from '../types';
import type { DeliveryCharges } from '../types/settings';
import { deliveryFee } from './delivery';

/** Totals with the store's delivery charges (from store settings). */
export const calculateCartTotals = (items: CartItem[], charges: DeliveryCharges): CartTotals => {
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 100) / 100;
  const shipping = deliveryFee(charges, subtotal);
  return { subtotal, shipping, total: Math.round((subtotal + shipping) * 100) / 100, freeDeliveryOver: charges.freeOver };
};
