import { CURRENCY, CURRENCY_LOCALE } from '../constants';

export const formatPrice = (amount: number): string =>
  new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
