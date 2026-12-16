import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { returnActions } from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { AdminReturnsService } from './admin-returns.service';
import { ReturnsService } from './returns.service';

const row = (over: Record<string, unknown> = {}) => ({
  id: 'RT-1',
  orderId: 'EG-1',
  status: 'REQUESTED',
  reason: 'DAMAGED',
  resolution: 'REPLACEMENT',
  details: null,
  items: [{ lineNo: 1, quantity: 1, unitPrice: new Prisma.Decimal('199'), isPlant: true }],
  photos: [],
  events: [{ status: 'REQUESTED', note: null, actor: 'Customer', createdAt: new Date() }],
  itemsTotal: new Prisma.Decimal('199'),
  fee: new Prisma.Decimal('0'),
  refundAmount: new Prisma.Decimal('0'),
  teamNote: null,
  createdAt: new Date(),
  decidedAt: null,
  refund: null,
  refundUpi: null,
  refundReference: null,
  refundedAt: null,
  order: { email: 'asha@example.com', shippingAddress: { fullName: 'Asha Verma' }, paymentMethod: 'UPI', items: [{ lineNo: 1, productName: 'Money Plant', variantName: null, imageKey: null }] },
  ...over,
});
const pots = { resolution: 'REFUND', reason: 'CHANGED_MIND', items: [{ lineNo: 2, quantity: 2, unitPrice: new Prisma.Decimal('79'), isPlant: false }] };

describe('returnActions', () => {
  it('lets the team approve or reject a waiting request, then the right next step', () => {
    const plant = [{ isPlant: true }];
    const pot = [{ isPlant: false }];
    expect(returnActions({ status: 'REQUESTED', resolution: 'REFUND', items: pot }, true)).toEqual(['APPROVE', 'REJECT']);
    expect(returnActions({ status: 'APPROVED', resolution: 'REPLACEMENT', items: plant }, true)).toEqual(['REPLACED']);
    expect(returnActions({ status: 'APPROVED', resolution: 'REFUND', items: pot }, true)).toEqual(['RECEIVED']);
    // A plant isn't sent back: the refund follows approval. Items are refunded once they're back.
    expect(returnActions({ status: 'APPROVED', resolution: 'REFUND', items: plant }, true)).toEqual(['REFUND', 'REFUND_BY_HAND']);
    expect(returnActions({ status: 'RECEIVED', resolution: 'REFUND', items: pot }, true)).toEqual(['REFUND', 'REFUND_BY_HAND']);
    // Cash on delivery: only by hand.
    expect(returnActions({ status: 'RECEIVED', resolution: 'REFUND', items: pot }, false)).toEqual(['REFUND_BY_HAND']);
    expect(returnActions({ status: 'REFUNDED', resolution: 'REFUND', items: pot }, true)).toEqual([]);
    expect(returnActions({ status: 'WITHDRAWN', resolution: 'REFUND', items: pot }, true)).toEqual([]);
  });
});

describe('AdminReturnsService', () => {
  let prisma: Record<string, any>;
  let tx: Record<string, any>;
  let mail: { sendReturnUpdated: jest.Mock; sendReturnRefunded: jest.Mock };
  let refunds: { refundReturn: jest.Mock; onSettled: jest.Mock };
  let service: AdminReturnsService;

  beforeEach(() => {
    tx = { returnRequest: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) }, returnEvent: { create: jest.fn() } };
    prisma = {
      returnRequest: { findUnique: jest.fn().mockResolvedValueOnce(row()).mockResolvedValue(row({ status: 'APPROVED' })), updateMany: jest.fn() },
      returnEvent: { create: jest.fn() },
      $transaction: jest.fn((arg: unknown) => (typeof arg === 'function' ? arg(tx) : Promise.all(arg as unknown[]))),
    };
    mail = { sendReturnUpdated: jest.fn(), sendReturnRefunded: jest.fn() };
    refunds = { refundReturn: jest.fn().mockResolvedValue({ outcome: 'started' }), onSettled: jest.fn() };
    const returns = new ReturnsService(prisma as never, {} as never, { publicUrl: (k: string) => k } as never, { toAsset: jest.fn() } as never, {} as never);
    service = new AdminReturnsService(prisma as never, returns, mail as never, refunds as never);
  });

  it('approves: records who decided, keeps the note for the customer, logs the step and emails them', async () => {
    const r = await service.act('RT-1', { action: 'APPROVE', note: 'Sorry about that!' }, 'admin@shop.in');
    const update = tx.returnRequest.updateMany.mock.calls[0][0];
    expect(update.where).toEqual({ id: 'RT-1', status: 'REQUESTED' });
    expect(update.data).toMatchObject({ status: 'APPROVED', teamNote: 'Sorry about that!', decidedBy: 'admin@shop.in' });
    expect(tx.returnEvent.create).toHaveBeenCalledWith({ data: { returnId: 'RT-1', status: 'APPROVED', note: 'Sorry about that!', actor: 'admin@shop.in' } });
    expect(mail.sendReturnUpdated).toHaveBeenCalledWith({ orderId: 'EG-1', name: 'Asha Verma', email: 'asha@example.com' }, r, 'APPROVE');
    expect(r.actions).toEqual(['REPLACED']);
  });

  it('needs a reason to reject', async () => {
    await expect(service.act('RT-1', { action: 'REJECT' }, 'a')).rejects.toThrow(BadRequestException);
    expect(tx.returnRequest.updateMany).not.toHaveBeenCalled();
  });

  it('refuses a step that doesn’t fit: received for a plant, anything on a withdrawn request', async () => {
    prisma.returnRequest.findUnique.mockReset().mockResolvedValue(row({ status: 'APPROVED' }));
    await expect(service.act('RT-1', { action: 'RECEIVED' }, 'a')).rejects.toThrow('can’t be marked received');
    prisma.returnRequest.findUnique.mockResolvedValue(row({ status: 'WITHDRAWN' }));
    await expect(service.act('RT-1', { action: 'APPROVE' }, 'a')).rejects.toThrow('withdrawn');
  });

  it('marks returned items received without changing who decided', async () => {
    prisma.returnRequest.findUnique.mockReset().mockResolvedValueOnce(row({ ...pots, status: 'APPROVED' })).mockResolvedValue(row({ ...pots, status: 'RECEIVED' }));
    await service.act('RT-1', { action: 'RECEIVED' }, 'a');
    expect(tx.returnRequest.updateMany.mock.calls[0][0].data).toEqual({ status: 'RECEIVED' });
  });

  it('refuses when someone else moved the request first, and sends no email', async () => {
    tx.returnRequest.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.act('RT-1', { action: 'APPROVE' }, 'a')).rejects.toThrow(ConflictException);
    expect(mail.sendReturnUpdated).not.toHaveBeenCalled();
  });

  it('404s an unknown request', async () => {
    prisma.returnRequest.findUnique.mockReset().mockResolvedValue(null);
    await expect(service.act('RT-X', { action: 'APPROVE' }, 'a')).rejects.toThrow(NotFoundException);
  });

  describe('refunds', () => {
    const received = (over: Record<string, unknown> = {}) => row({ ...pots, status: 'RECEIVED', refundAmount: new Prisma.Decimal('59'), ...over });

    it('refunds through Razorpay, then marks the request refunded and tells the customer', async () => {
      prisma.returnRequest.findUnique.mockReset().mockResolvedValueOnce(received()).mockResolvedValue(received({ status: 'REFUNDED' }));
      await service.act('RT-1', { action: 'REFUND' }, 'a');
      expect(refunds.refundReturn).toHaveBeenCalledWith('EG-1', 'RT-1', new Prisma.Decimal('59'));
      expect(tx.returnRequest.updateMany.mock.calls[0][0]).toEqual({ where: { id: 'RT-1', status: 'RECEIVED' }, data: { status: 'REFUNDED' } });
      expect(tx.returnEvent.create.mock.calls[0][0].data.note).toContain('₹59 started through Razorpay');
      expect(mail.sendReturnUpdated.mock.calls[0][2]).toBe('REFUND');
    });

    it('keeps the request where it was when Razorpay refuses, and logs why', async () => {
      prisma.returnRequest.findUnique.mockReset().mockResolvedValue(received());
      refunds.refundReturn.mockResolvedValue({ outcome: 'failed', error: 'Insufficient balance' });
      const r = await service.act('RT-1', { action: 'REFUND' }, 'a');
      expect(r.status).toBe('RECEIVED');
      expect(tx.returnRequest.updateMany).not.toHaveBeenCalled();
      expect(prisma.returnEvent.create.mock.calls[0][0].data).toMatchObject({ status: 'RECEIVED', note: 'Razorpay refund failed: Insufficient balance' });
      expect(mail.sendReturnUpdated).not.toHaveBeenCalled();
    });

    it('cash on delivery: only by hand, with the UPI transaction reference', async () => {
      const cod = (over: Record<string, unknown> = {}) =>
        received({ refundUpi: 'asha@okhdfc', order: { ...row().order, paymentMethod: 'COD' }, ...over });
      prisma.returnRequest.findUnique.mockReset().mockResolvedValue(cod());
      await expect(service.act('RT-1', { action: 'REFUND' }, 'a')).rejects.toThrow(BadRequestException);
      await expect(service.act('RT-1', { action: 'REFUND_BY_HAND' }, 'a')).rejects.toThrow('transaction reference');
      await service.act('RT-1', { action: 'REFUND_BY_HAND', reference: '412345678901' }, 'a');
      expect(refunds.refundReturn).not.toHaveBeenCalled();
      expect(tx.returnRequest.updateMany.mock.calls[0][0].data).toMatchObject({ status: 'REFUNDED', refundReference: '412345678901' });
      expect(tx.returnEvent.create.mock.calls[0][0].data.note).toBe('Refunded ₹59 by hand · ref 412345678901');
    });

    it('a Razorpay refund that fails later puts the request back for the team', async () => {
      const settled = refunds.onSettled.mock.calls.length ? refunds.onSettled.mock.calls[0][0] : (service.onModuleInit(), refunds.onSettled.mock.calls[0][0]);
      prisma.returnRequest.findUnique.mockReset().mockResolvedValue(received({ status: 'REFUNDED' }));
      await settled({ orderId: 'EG-1', amount: 59, returnId: 'RT-1', status: 'FAILED' });
      expect(prisma.returnRequest.updateMany).toHaveBeenCalledWith({ where: { id: 'RT-1', status: 'REFUNDED' }, data: { status: 'RECEIVED' } });
      await settled({ orderId: 'EG-1', amount: 59, returnId: 'RT-1', status: 'PROCESSED' });
      expect(mail.sendReturnRefunded).toHaveBeenCalledTimes(1);
      await settled({ orderId: 'EG-1', amount: 1499, status: 'PROCESSED' }); // a cancelled order's: not ours
      expect(mail.sendReturnRefunded).toHaveBeenCalledTimes(1);
    });
  });
});

describe('ReturnsService.withdraw', () => {
  it('only while waiting, and logs it as the customer', async () => {
    const tx = { returnRequest: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) }, returnEvent: { create: jest.fn() } };
    const prisma = { returnRequest: { findUnique: jest.fn().mockResolvedValue({ id: 'RT-1', userId: 'u1' }) }, $transaction: jest.fn((fn: (t: unknown) => unknown) => fn(tx)) };
    const service = new ReturnsService(prisma as never, {} as never, {} as never, {} as never, {} as never);
    jest.spyOn(service, 'get').mockResolvedValue({ id: 'RT-1' } as never);
    await service.withdraw('RT-1', 'u1');
    expect(tx.returnEvent.create).toHaveBeenCalledWith({ data: { returnId: 'RT-1', status: 'WITHDRAWN', actor: 'Customer' } });
    tx.returnRequest.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.withdraw('RT-1', 'u1')).rejects.toThrow('already been looked at');
    await expect(service.withdraw('RT-1', 'u2')).rejects.toThrow(NotFoundException);
  });
});
