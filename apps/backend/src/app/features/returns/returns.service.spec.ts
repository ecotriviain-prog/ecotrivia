import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { ReturnsService } from './returns.service';

const DAY = 86_400_000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY);
const item = (lineNo: number, type: string, quantity = 1, price = '500') => ({
  lineNo, quantity, productName: `Item ${lineNo}`, variantName: null, imageKey: null,
  unitPrice: new Prisma.Decimal(price), product: { type },
});
const order = (over: Record<string, unknown> = {}) => ({
  id: 'EG-1',
  userId: 'u1',
  status: 'DELIVERED',
  items: [item(1, 'PLANT'), item(2, 'POT', 2, '300')],
  events: [{ createdAt: daysAgo(1) }],
  returns: [] as unknown[],
  ...over,
});
const settings = (over: Record<string, unknown> = {}) => ({ returnsDays: 7, guaranteeDays: 2, returnFee: 99, ...over });

describe('ReturnsService', () => {
  let prisma: Record<string, any>;
  let tx: Record<string, any>;
  let settingsGet: jest.Mock;
  let mail: { sendReturnRequested: jest.Mock };
  let service: ReturnsService;

  beforeEach(() => {
    tx = { returnItem: { groupBy: jest.fn().mockResolvedValue([]) }, returnRequest: { create: jest.fn() } };
    prisma = {
      order: { findUnique: jest.fn().mockResolvedValue(order()) },
      mediaAsset: { findMany: jest.fn().mockResolvedValue([{ id: 'ph-1', kind: 'return', uploadedById: 'u1', _count: { returnPhotos: 0 } }]) },
      $transaction: jest.fn((fn: (t: unknown) => unknown) => fn(tx)),
    };
    settingsGet = jest.fn().mockResolvedValue(settings());
    mail = { sendReturnRequested: jest.fn() };
    service = new ReturnsService(prisma as never, { get: settingsGet } as never, { publicUrl: (k: string) => k } as never, { toAsset: jest.fn() } as never, mail as never);
    jest.spyOn(service, 'get').mockResolvedValue({ id: 'RT-1' } as never);
  });

  const created = () => tx.returnRequest.create.mock.calls[0][0].data;

  describe('cash on delivery refunds', () => {
    const cod = () => order({ paymentMethod: 'COD' });
    const potRefund = { reason: 'CHANGED_MIND', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 1 }], photoIds: [] } as never;

    it('needs a UPI ID to send the refund to, and keeps it', async () => {
      prisma.order.findUnique.mockResolvedValue(cod());
      await expect(service.create('EG-1', 'u1', potRefund)).rejects.toThrow('UPI ID');
      await service.create('EG-1', 'u1', { ...(potRefund as object), refundUpi: 'asha@okhdfc' } as never);
      expect(created().refundUpi).toBe('asha@okhdfc');
    });

    it('doesn’t keep a UPI ID for a paid online order', async () => {
      await service.create('EG-1', 'u1', { ...(potRefund as object), refundUpi: 'asha@okhdfc' } as never);
      expect(created().refundUpi).toBeNull();
    });
  });

  describe('what can be returned', () => {
    it('gives each line its own window: plants by the guarantee, others by the returns days', async () => {
      const r = await service.forOrder('EG-1', 'u1');
      expect(r.lines.map((l) => [l.isPlant, l.available])).toEqual([[true, 1], [false, 2]]);
      const delivered = new Date(r.deliveredAt as string).getTime();
      expect(new Date(r.lines[0].until as string).getTime() - delivered).toBe(2 * DAY);
      expect(new Date(r.lines[1].until as string).getTime() - delivered).toBe(7 * DAY);
      expect(r.returnFee).toBe(99);
    });

    it('closes plants after the guarantee window but keeps other items open', async () => {
      prisma.order.findUnique.mockResolvedValue(order({ events: [{ createdAt: daysAgo(3) }] }));
      const [plant, pot] = (await service.forOrder('EG-1', 'u1')).lines;
      expect(plant.available).toBe(0);
      expect(plant.why).toContain('within 2 days');
      expect(pot.available).toBe(2);
    });

    it('nothing before delivery, and nothing while the setting is off', async () => {
      prisma.order.findUnique.mockResolvedValue(order({ status: 'SHIPPED', events: [] }));
      expect((await service.forOrder('EG-1', 'u1')).lines.every((l) => l.available === 0)).toBe(true);
      prisma.order.findUnique.mockResolvedValue(order());
      settingsGet.mockResolvedValue(settings({ returnsDays: null, guaranteeDays: null }));
      expect((await service.forOrder('EG-1', 'u1')).lines.every((l) => l.available === 0)).toBe(true);
    });

    it('counts what is already in an open request, but not withdrawn or rejected ones', async () => {
      prisma.order.findUnique.mockResolvedValue(order({
        returns: [
          { status: 'REQUESTED', items: [{ lineNo: 2, quantity: 1 }], photos: [] },
          { status: 'REJECTED', items: [{ lineNo: 2, quantity: 1 }], photos: [] },
          { status: 'WITHDRAWN', items: [{ lineNo: 2, quantity: 1 }], photos: [] },
        ],
      }));
      service.toRequest = jest.fn() as never;
      expect((await service.forOrder('EG-1', 'u1')).lines[1].available).toBe(1);
    });

    it('hides other people’s orders', async () => {
      await expect(service.forOrder('EG-1', 'someone-else')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('asking', () => {
    it('a damaged plant with a photo: replaced, nothing refunded, no fee', async () => {
      await service.create('EG-1', 'u1', { reason: 'DAMAGED', resolution: 'REPLACEMENT', items: [{ lineNo: 1, quantity: 1 }], photoIds: ['ph-1'] });
      expect(created()).toMatchObject({ reason: 'DAMAGED', resolution: 'REPLACEMENT', itemsTotal: 500, fee: 0, refundAmount: 0 });
      expect(created().items.create[0]).toMatchObject({ lineNo: 1, quantity: 1, isPlant: true });
      expect(created().photos.create).toEqual([{ mediaId: 'ph-1', position: 0 }]);
      expect(mail.sendReturnRequested).toHaveBeenCalledTimes(1);
    });

    it('change of mind on a pot: refund less the return fee', async () => {
      await service.create('EG-1', 'u1', { reason: 'CHANGED_MIND', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 2 }], photoIds: [] });
      expect(created()).toMatchObject({ itemsTotal: 600, fee: 99, refundAmount: 501 });
    });

    it('live plants can’t be returned for a change of mind', async () => {
      await expect(service.create('EG-1', 'u1', { reason: 'CHANGED_MIND', resolution: 'REFUND', items: [{ lineNo: 1, quantity: 1 }], photoIds: [] }))
        .rejects.toThrow('Live plants can’t be sent back');
    });

    it('“dead plant” is only for plants, and replacements only for plants', async () => {
      await expect(service.create('EG-1', 'u1', { reason: 'DEAD_PLANT', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 1 }], photoIds: ['ph-1'] }))
        .rejects.toBeInstanceOf(BadRequestException);
      await expect(service.create('EG-1', 'u1', { reason: 'DAMAGED', resolution: 'REPLACEMENT', items: [{ lineNo: 2, quantity: 1 }], photoIds: ['ph-1'] }))
        .rejects.toThrow('Replacements are for plants');
    });

    it('damage needs a photo', async () => {
      await expect(service.create('EG-1', 'u1', { reason: 'DAMAGED', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 1 }], photoIds: [] }))
        .rejects.toThrow('at least one photo');
    });

    it('refuses someone else’s photo', async () => {
      prisma.mediaAsset.findMany.mockResolvedValue([{ id: 'ph-1', kind: 'return', uploadedById: 'u2', _count: { returnPhotos: 0 } }]);
      await expect(service.create('EG-1', 'u1', { reason: 'DAMAGED', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 1 }], photoIds: ['ph-1'] }))
        .rejects.toThrow('couldn’t be used');
    });

    it('can’t ask for more than was ordered', async () => {
      await expect(service.create('EG-1', 'u1', { reason: 'CHANGED_MIND', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 3 }], photoIds: [] }))
        .rejects.toThrow('Only 2');
    });

    it('stops a double tap: the items were taken meanwhile', async () => {
      tx.returnItem.groupBy.mockResolvedValue([{ lineNo: 2, _sum: { quantity: 2 } }]);
      await expect(service.create('EG-1', 'u1', { reason: 'CHANGED_MIND', resolution: 'REFUND', items: [{ lineNo: 2, quantity: 1 }], photoIds: [] }))
        .rejects.toBeInstanceOf(ConflictException);
      expect(tx.returnRequest.create).not.toHaveBeenCalled();
      expect(mail.sendReturnRequested).not.toHaveBeenCalled();
    });
  });
});
