import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';

const row = (status: string, paymentMethod = 'UPI', userId = 'u1') => ({
  id: 'EG-1',
  userId,
  status,
  paymentMethod,
  items: [
    { variantId: 'v1', quantity: 2 },
    { variantId: null, quantity: 1 }, // option deleted since
  ],
});

describe('OrdersService.cancelMine (shopper cancels)', () => {
  let prisma: Record<string, any>;
  let tx: Record<string, any>;
  let mail: Record<string, jest.Mock>;
  let refunds: { refundOrder: jest.Mock };
  let service: OrdersService;

  beforeEach(() => {
    tx = {
      order: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      productVariant: { updateMany: jest.fn() },
      orderEvent: { create: jest.fn() },
    };
    prisma = { order: { findUnique: jest.fn() }, $transaction: jest.fn((fn: (t: unknown) => unknown) => fn(tx)) };
    mail = { sendOrderCancelled: jest.fn(), sendShopperCancelledToTeam: jest.fn() };
    refunds = { refundOrder: jest.fn().mockResolvedValue('started') };
    const none = {} as never;
    service = new OrdersService(prisma as never, none, mail as never, none, none, none, none, refunds as never);
    // The order as the API shows it: only what the cancel rules read.
    (service as any).toOrder = (r: { status: string; paymentMethod: string }) => ({
      status: r.status,
      awaitingPayment: r.paymentMethod !== 'COD' && r.status === 'PENDING',
    });
    jest.spyOn(service, 'findOne').mockResolvedValue({ id: 'EG-1' } as never);
  });

  it('hides orders that are not theirs', async () => {
    prisma.order.findUnique.mockResolvedValue(row('PAID', 'UPI', 'someone-else'));
    await expect(service.cancelMine('EG-1', 'u1', { reason: 'MISTAKE' })).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it.each(['SHIPPED', 'DELIVERED', 'CANCELLED'])('refuses a %s order', async (status) => {
    prisma.order.findUnique.mockResolvedValue(row(status));
    await expect(service.cancelMine('EG-1', 'u1', { reason: 'MISTAKE' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('refuses an online order still waiting for payment', async () => {
    prisma.order.findUnique.mockResolvedValue(row('PENDING', 'UPI'));
    await expect(service.cancelMine('EG-1', 'u1', { reason: 'MISTAKE' })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('cancels a paid order: stock back, reason logged, refund started and told to both sides', async () => {
    prisma.order.findUnique.mockResolvedValue(row('PAID', 'UPI'));
    await service.cancelMine('EG-1', 'u1', { reason: 'OTHER', details: 'Moving house' });

    expect(tx.order.updateMany).toHaveBeenCalledWith({ where: { id: 'EG-1', status: 'PAID' }, data: { status: 'CANCELLED' } });
    expect(tx.productVariant.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.productVariant.updateMany).toHaveBeenCalledWith({ where: { id: 'v1' }, data: { stock: { increment: 2 } } });
    expect(tx.orderEvent.create.mock.calls[0][0].data).toMatchObject({ status: 'CANCELLED', actor: 'Customer' });
    expect(tx.orderEvent.create.mock.calls[0][0].data.note).toContain('Something else');
    expect(tx.orderEvent.create.mock.calls[0][0].data.note).toContain('Moving house');
    expect(mail.sendOrderCancelled.mock.calls[0][1]).toMatchObject({ refund: true });
    expect(refunds.refundOrder).toHaveBeenCalledWith('EG-1');
    expect(mail.sendShopperCancelledToTeam.mock.calls[0][1]).toMatchObject({ refund: 'started' });
  });

  it('tells the team to refund by hand when the automatic refund fails', async () => {
    prisma.order.findUnique.mockResolvedValue(row('PAID', 'CARD'));
    refunds.refundOrder.mockResolvedValue('failed');
    await service.cancelMine('EG-1', 'u1', { reason: 'MISTAKE' });
    expect(mail.sendOrderCancelled.mock.calls[0][1]).toMatchObject({ refund: true });
    expect(mail.sendShopperCancelledToTeam.mock.calls[0][1]).toMatchObject({ refund: 'failed' });
  });

  it('cancels a cash-on-delivery order with nothing to refund', async () => {
    prisma.order.findUnique.mockResolvedValue(row('PENDING', 'COD'));
    await service.cancelMine('EG-1', 'u1', { reason: 'MISTAKE' });
    expect(mail.sendOrderCancelled.mock.calls[0][1]).toMatchObject({ refund: false });
    expect(refunds.refundOrder).not.toHaveBeenCalled();
  });

  it('stops if the order changed meanwhile (e.g. just shipped)', async () => {
    prisma.order.findUnique.mockResolvedValue(row('PAID'));
    tx.order.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.cancelMine('EG-1', 'u1', { reason: 'MISTAKE' })).rejects.toBeInstanceOf(ConflictException);
    expect(tx.productVariant.updateMany).not.toHaveBeenCalled();
    expect(mail.sendOrderCancelled).not.toHaveBeenCalled();
    expect(refunds.refundOrder).not.toHaveBeenCalled();
  });
});
