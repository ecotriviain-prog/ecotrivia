import { ServiceUnavailableException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { RefundsService } from './refunds.service';

const D = (v: string) => new Prisma.Decimal(v);
const paid = { id: 'p1', orderId: 'EG-1', providerPaymentId: 'pay_1', amount: D('1499.00') };
const dup = () => new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' });
const refundRow = (over: Record<string, unknown> = {}) => ({ id: 'r1', providerRefundId: 'rfnd_1', status: 'PENDING', amount: D('1499'), returnId: null, ...over });

describe('RefundsService', () => {
  let prisma: Record<string, any>;
  let razorpay: { enabled: boolean; refund: jest.Mock; listRefunds: jest.Mock };
  let service: RefundsService;

  beforeEach(() => {
    prisma = {
      payment: { findMany: jest.fn().mockResolvedValue([paid]), findUnique: jest.fn(), findFirst: jest.fn() },
      refund: {
        create: jest.fn().mockResolvedValue({ id: 'r1' }),
        update: jest.fn(),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        findFirstOrThrow: jest.fn().mockResolvedValue({ id: 'r1' }),
        findUnique: jest.fn(),
      },
      order: { findUnique: jest.fn().mockResolvedValue({ status: 'CANCELLED' }) },
      orderEvent: { create: jest.fn() },
    };
    razorpay = {
      enabled: true,
      refund: jest.fn().mockResolvedValue({ id: 'rfnd_1', payment_id: 'pay_1', amount: 149900, status: 'pending' }),
      listRefunds: jest.fn().mockResolvedValue([]),
    };
    service = new RefundsService(prisma as never, razorpay as never);
  });

  describe('a cancelled order', () => {
    it('refunds the full amount in paise and records Razorpay’s refund id', async () => {
      await expect(service.refundOrder('EG-1')).resolves.toBe('started');
      expect(razorpay.refund).toHaveBeenCalledWith('pay_1', 149900, { orderId: 'EG-1' });
      expect(prisma.refund.create.mock.calls[0][0].data).toMatchObject({ paymentId: 'p1', returnId: null });
      expect(prisma.refund.updateMany).toHaveBeenCalledWith({
        where: { id: 'r1', status: 'PENDING' },
        data: expect.objectContaining({ providerRefundId: 'rfnd_1', status: 'PENDING' }),
      });
      expect(prisma.orderEvent.create.mock.calls[0][0].data.note).toContain('Refund of ₹1,499 started');
    });

    it('only looks at payments without a cancellation refund (return refunds don’t count)', async () => {
      await service.refundOrder('EG-1');
      expect(prisma.payment.findMany.mock.calls[0][0].where.refunds).toEqual({ none: { returnId: null, status: { not: 'FAILED' } } });
    });

    it('does nothing when there is no paid online payment', async () => {
      prisma.payment.findMany.mockResolvedValue([]);
      await expect(service.refundOrder('EG-1')).resolves.toBe('none');
      expect(razorpay.refund).not.toHaveBeenCalled();
    });

    it('never refunds twice: a payment already being refunded is skipped', async () => {
      prisma.refund.create.mockRejectedValue(dup());
      prisma.refund.updateMany.mockResolvedValue({ count: 0 }); // not a failed one to retry
      await expect(service.refundOrder('EG-1')).resolves.toBe('none');
      expect(razorpay.refund).not.toHaveBeenCalled();
    });

    it('tries a failed refund again', async () => {
      prisma.refund.create.mockRejectedValue(dup());
      await expect(service.refundOrder('EG-1')).resolves.toBe('started');
      expect(prisma.refund.updateMany.mock.calls[0][0]).toEqual({
        where: { paymentId: 'p1', returnId: null, status: 'FAILED' },
        data: { status: 'PENDING', error: null, amount: paid.amount },
      });
      expect(razorpay.refund).toHaveBeenCalledTimes(1);
    });

    it('records a refund already made by hand in the dashboard instead of failing', async () => {
      razorpay.refund.mockRejectedValue(new ServiceUnavailableException('x', { cause: new Error('The payment has been fully refunded already') }));
      razorpay.listRefunds.mockResolvedValue([{ id: 'rfnd_hand', payment_id: 'pay_1', amount: 149900, status: 'processed' }]);
      await expect(service.refundOrder('EG-1')).resolves.toBe('started');
      expect(prisma.refund.updateMany).toHaveBeenCalledWith({
        where: { id: 'r1', status: 'PENDING' },
        data: expect.objectContaining({ providerRefundId: 'rfnd_hand', status: 'PROCESSED' }),
      });
    });

    it('records Razorpay’s reason and asks the team to refund by hand when it refuses', async () => {
      razorpay.refund.mockRejectedValue(new ServiceUnavailableException('x', { cause: new Error('The amount must be at least INR 1.00') }));
      await expect(service.refundOrder('EG-1')).resolves.toBe('failed');
      expect(prisma.refund.updateMany).toHaveBeenCalledWith({
        where: { id: 'r1', status: 'PENDING' },
        data: { status: 'FAILED', error: 'The amount must be at least INR 1.00' },
      });
      expect(prisma.orderEvent.create.mock.calls[0][0].data.note).toContain('refund it in the Razorpay dashboard');
    });

    it('fails safely when online payments are switched off', async () => {
      razorpay.enabled = false;
      await expect(service.refundOrder('EG-1')).resolves.toBe('failed');
      expect(razorpay.refund).not.toHaveBeenCalled();
    });

    it('tells the listeners at once when Razorpay finishes the refund straight away', async () => {
      const told = jest.fn().mockResolvedValue(undefined);
      service.onSettled(told);
      razorpay.refund.mockResolvedValue({ id: 'rfnd_1', payment_id: 'pay_1', amount: 149900, status: 'processed' });
      await service.refundOrder('EG-1');
      expect(told).toHaveBeenCalledWith({ orderId: 'EG-1', amount: 1499, returnId: undefined, status: 'PROCESSED' });
    });
  });

  describe('a return', () => {
    beforeEach(() => prisma.payment.findFirst.mockResolvedValue({ ...paid, refunds: [] }));

    it('refunds part of the payment, tagged with the return so it can be found again', async () => {
      await expect(service.refundReturn('EG-1', 'RT-1', D('400'))).resolves.toEqual({ outcome: 'started' });
      expect(razorpay.refund).toHaveBeenCalledWith('pay_1', 40000, { orderId: 'EG-1', returnId: 'RT-1' });
      expect(prisma.refund.create.mock.calls[0][0].data).toMatchObject({ paymentId: 'p1', returnId: 'RT-1', amount: D('400') });
      expect(prisma.orderEvent.create.mock.calls[0][0].data.note).toContain('₹400 for return RT-1 started');
    });

    it('won’t refund more than is left of the payment', async () => {
      prisma.payment.findFirst.mockResolvedValue({ ...paid, refunds: [refundRow({ amount: D('1200'), returnId: 'RT-0', status: 'PROCESSED' })] });
      const r = await service.refundReturn('EG-1', 'RT-1', D('400'));
      expect(r.outcome).toBe('failed');
      expect(r.error).toContain('₹299');
      expect(razorpay.refund).not.toHaveBeenCalled();
    });

    it('a refund already under way counts as started (a double tap refunds once)', async () => {
      prisma.payment.findFirst.mockResolvedValue({ ...paid, refunds: [refundRow({ amount: D('400'), returnId: 'RT-1' })] });
      await expect(service.refundReturn('EG-1', 'RT-1', D('400'))).resolves.toEqual({ outcome: 'started' });
      expect(razorpay.refund).not.toHaveBeenCalled();
    });

    it('a retry finds the return’s earlier refund by its note, not another return’s', async () => {
      razorpay.refund.mockRejectedValue(new ServiceUnavailableException('x', { cause: new Error('refused') }));
      razorpay.listRefunds.mockResolvedValue([
        { id: 'rfnd_other', payment_id: 'pay_1', amount: 20000, status: 'processed', notes: { returnId: 'RT-0' } },
        { id: 'rfnd_mine', payment_id: 'pay_1', amount: 40000, status: 'pending', notes: { returnId: 'RT-1' } },
      ]);
      await service.refundReturn('EG-1', 'RT-1', D('400'));
      expect(prisma.refund.updateMany.mock.calls.at(-1)[0].data).toMatchObject({ providerRefundId: 'rfnd_mine' });
    });

    it('gives Razorpay’s reason when it refuses', async () => {
      razorpay.refund.mockRejectedValue(new ServiceUnavailableException('x', { cause: new Error('Insufficient balance') }));
      prisma.refund.findUnique.mockResolvedValue({ error: 'Insufficient balance' });
      await expect(service.refundReturn('EG-1', 'RT-1', D('400'))).resolves.toEqual({ outcome: 'failed', error: 'Insufficient balance' });
    });

    it('says so when the order wasn’t paid online', async () => {
      prisma.payment.findFirst.mockResolvedValue(null);
      expect((await service.refundReturn('EG-1', 'RT-1', D('400'))).error).toContain('by hand');
    });
  });

  describe('webhook', () => {
    const entity = (status: 'pending' | 'processed' | 'failed', id = 'rfnd_1', amount = 149900) => ({ id, payment_id: 'pay_1', amount, status });
    const payment = (refunds: unknown[], orderStatus = 'CANCELLED') => ({ ...paid, refunds, order: { status: orderStatus } });

    it('marks the refund processed and tells the listeners once', async () => {
      const told = jest.fn().mockResolvedValue(undefined);
      service.onSettled(told);
      prisma.payment.findUnique.mockResolvedValue(payment([refundRow()]));
      await service.onWebhook(entity('processed'));
      expect(told).toHaveBeenCalledWith({ orderId: 'EG-1', amount: 1499, returnId: undefined, status: 'PROCESSED' });
      prisma.payment.findUnique.mockResolvedValue(payment([refundRow({ status: 'PROCESSED' })]));
      await service.onWebhook(entity('processed'));
      expect(told).toHaveBeenCalledTimes(1);
      expect(prisma.refund.update.mock.calls[0][0]).toMatchObject({ where: { id: 'r1' }, data: { status: 'PROCESSED', providerRefundId: 'rfnd_1' } });
      expect(prisma.orderEvent.create.mock.calls[0][0].data.note).toContain('completed');
    });

    it('settles the right refund when a payment has several, and names the return', async () => {
      const told = jest.fn().mockResolvedValue(undefined);
      service.onSettled(told);
      prisma.payment.findUnique.mockResolvedValue(payment([refundRow(), refundRow({ id: 'r2', providerRefundId: 'rfnd_2', amount: D('400'), returnId: 'RT-1' })], 'DELIVERED'));
      await service.onWebhook(entity('failed', 'rfnd_2', 40000));
      expect(prisma.refund.update.mock.calls[0][0].where).toEqual({ id: 'r2' });
      expect(told).toHaveBeenCalledWith({ orderId: 'EG-1', amount: 400, returnId: 'RT-1', status: 'FAILED' });
    });

    it('matches one of ours that is still waiting for its id by amount', async () => {
      prisma.payment.findUnique.mockResolvedValue(payment([refundRow({ id: 'r2', providerRefundId: null, amount: D('400'), returnId: 'RT-1' })], 'DELIVERED'));
      await service.onWebhook(entity('pending', 'rfnd_2', 40000));
      expect(prisma.refund.update.mock.calls[0][0]).toMatchObject({ where: { id: 'r2' }, data: { providerRefundId: 'rfnd_2' } });
    });

    it('never moves a processed refund back', async () => {
      prisma.payment.findUnique.mockResolvedValue(payment([refundRow({ status: 'PROCESSED' })]));
      await service.onWebhook(entity('pending'));
      expect(prisma.refund.update).not.toHaveBeenCalled();
    });

    it('records a refund made by hand in the dashboard on a cancelled order', async () => {
      prisma.payment.findUnique.mockResolvedValue(payment([]));
      await service.onWebhook(entity('processed', 'rfnd_hand'));
      expect(prisma.refund.create.mock.calls[0][0].data).toMatchObject({ orderId: 'EG-1', paymentId: 'p1', status: 'PROCESSED' });
    });

    it('doesn’t treat a hand refund on a delivered order as the order’s refund', async () => {
      prisma.payment.findUnique.mockResolvedValue(payment([], 'DELIVERED'));
      await service.onWebhook(entity('processed', 'rfnd_hand'));
      expect(prisma.refund.create).not.toHaveBeenCalled();
    });

    it('ignores payments that are not ours', async () => {
      prisma.payment.findUnique.mockResolvedValue(null);
      await service.onWebhook(entity('processed'));
      expect(prisma.refund.update).not.toHaveBeenCalled();
      expect(prisma.refund.create).not.toHaveBeenCalled();
    });
  });
});

describe('RefundsService.checkPending', () => {
  it('asks Razorpay about pending refunds and records the answer', async () => {
    const prisma: Record<string, any> = {
      refund: { findMany: jest.fn().mockResolvedValue([{ providerRefundId: 'rfnd_1' }]), update: jest.fn() },
      payment: { findUnique: jest.fn().mockResolvedValue({ ...paid, refunds: [refundRow()], order: { status: 'CANCELLED' } }) },
      order: { findUnique: jest.fn().mockResolvedValue({ status: 'CANCELLED' }) },
      orderEvent: { create: jest.fn() },
    };
    const razorpay = { enabled: true, getRefund: jest.fn().mockResolvedValue({ id: 'rfnd_1', payment_id: 'pay_1', amount: 149900, status: 'processed' }) };
    const service = new RefundsService(prisma as never, razorpay as never);
    await expect(service.checkPending()).resolves.toBe(1);
    expect(razorpay.getRefund).toHaveBeenCalledWith('rfnd_1');
    expect(prisma.refund.update.mock.calls[0][0].data).toMatchObject({ status: 'PROCESSED' });
  });
});
