import type { PaymentConfig } from '@ecotrivia/shared-utility';
import { paymentsApi } from '@/services';
import { useQuery } from './useQuery';

/** Whether shoppers can pay online; `undefined` while loading. If it can't be loaded, cash on delivery only. */
export function usePaymentConfig(): PaymentConfig | undefined {
  const { data, error } = useQuery('payment-config', paymentsApi.config);
  return data ?? (error ? { online: false } : undefined);
}
