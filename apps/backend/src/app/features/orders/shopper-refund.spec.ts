import { Prisma } from '../../../generated/prisma/client';
import { shopperRefund } from './orders.service';

const at = (d: string) => new Date(`2026-12-${d}T10:00:00Z`);
const row = (status: 'PENDING' | 'PROCESSED' | 'FAILED', processedAt?: Date) => ({
  amount: new Prisma.Decimal('1499.00'),
  status,
  providerRefundId: 'rfnd_1',
  createdAt: at('16'),
  processedAt: processedAt ?? null,
});

describe('shopperRefund', () => {
  it('is nothing without a refund', () => {
    expect(shopperRefund([])).toBeUndefined();
  });

  it('shows a pending refund as started', () => {
    expect(shopperRefund([row('PENDING')])).toEqual({ amount: 1499, status: 'STARTED', startedAt: at('16').toISOString(), refundedAt: undefined, reference: 'rfnd_1' });
  });

  it('shows a failed one as started too (the team refunds it by hand)', () => {
    expect(shopperRefund([row('FAILED')])?.status).toBe('STARTED');
  });

  it('shows the day it was refunded', () => {
    expect(shopperRefund([row('PROCESSED', at('18'))])).toMatchObject({ status: 'REFUNDED', refundedAt: at('18').toISOString() });
  });
});
