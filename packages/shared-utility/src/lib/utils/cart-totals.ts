import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../constants';
import { CartItem, CartTotals } from '../types';

export const calculateCartTotals = (items: CartItem[]): CartTotals => {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
};
