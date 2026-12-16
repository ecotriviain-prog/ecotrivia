import { BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AdminOrdersService } from './admin-orders.service';
import { OrdersService } from './orders.service';
import { MailService } from '../../mail/mail.service';

const order = (status: string) => ({
  id: 'EG-1',
  status,
  items: [
    { variantId: 'v1', quantity: 2 },
    { variantId: null, quantity: 1 }, // option deleted since
  ],
});

describe('AdminOrdersService status changes', () => {
  let prisma: Record<string, any>;
  let tx: Record<string, any>;
  let service: AdminOrdersService;

  beforeEach(() => {
    tx = {
      order: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
      productVariant: { updateMany: jest.fn() },
      orderEvent: { create: jest.fn() },
    };
    prisma = {
      order: { findUnique: jest.fn() },
      $transaction: jest.fn((fn: (t: unknown) => unknown) => fn(tx)),
    };
    service = new AdminOrdersService(
      prisma as unknown as PrismaService,
      { toOrder: jest.fn(), refundCancelled: jest.fn() } as unknown as OrdersService,
      { sendOrderShipped: jest.fn(), sendOrderDelivered: jest.fn(), sendOrderCancelled: jest.fn() } as unknown as MailService,
    );
    jest.spyOn(service, 'get').mockResolvedValue({} as never);
  });

  it('refuses a step that is not allowed', async () => {
    prisma.order.findUnique.mockResolvedValue(order('DELIVERED'));
    await expect(service.setStatus('EG-1', { status: 'CANCELLED' }, 'a@b.c')).rejects.toThrow(BadRequestException);
    prisma.order.findUnique.mockResolvedValue(order('PENDING'));
    await expect(service.setStatus('EG-1', { status: 'DELIVERED' }, 'a@b.c')).rejects.toThrow("can't be marked delivered");
  });

  it('cancelling puts stock back for options that still exist, and records who did it', async () => {
    prisma.order.findUnique.mockResolvedValue(order('PAID'));
    await service.setStatus('EG-1', { status: 'CANCELLED', note: 'Customer asked' }, 'admin@x.in');
    expect(tx.productVariant.updateMany).toHaveBeenCalledTimes(1);
    expect(tx.productVariant.updateMany).toHaveBeenCalledWith({ where: { id: 'v1' }, data: { stock: { increment: 2 } } });
    expect(tx.orderEvent.create).toHaveBeenCalledWith({ data: { orderId: 'EG-1', status: 'CANCELLED', note: 'Customer asked', actor: 'admin@x.in' } });
  });

  it('shipping saves courier and tracking; other steps leave stock alone', async () => {
    prisma.order.findUnique.mockResolvedValue(order('PENDING'));
    await service.setStatus('EG-1', { status: 'SHIPPED', courier: 'Delhivery', trackingNumber: 'DL123' }, 'a@b.c');
    expect(tx.order.updateMany.mock.calls[0][0].data).toEqual({ status: 'SHIPPED', courier: 'Delhivery', trackingNumber: 'DL123' });
    expect(tx.productVariant.updateMany).not.toHaveBeenCalled();
  });

  it('refuses when someone else changed the order first', async () => {
    prisma.order.findUnique.mockResolvedValue(order('PENDING'));
    tx.order.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.setStatus('EG-1', { status: 'PAID' }, 'a@b.c')).rejects.toThrow(ConflictException);
  });
});

describe('AdminOrdersService.refundNow', () => {
  const make = (refundable: number) => {
    const prisma = { orderEvent: { create: jest.fn() } };
    const orders = { refundCancelled: jest.fn().mockResolvedValue('started') };
    const service = new AdminOrdersService(prisma as never, orders as never, {} as never);
    jest.spyOn(service, 'get').mockResolvedValue({ status: 'CANCELLED', refundable } as never);
    return { prisma, orders, service };
  };

  it('refuses when nothing is owed', async () => {
    const { service, orders } = make(0);
    await expect(service.refundNow('EG-1', 'admin@x')).rejects.toBeInstanceOf(BadRequestException);
    expect(orders.refundCancelled).not.toHaveBeenCalled();
  });

  it('logs who started it and refunds', async () => {
    const { service, orders, prisma } = make(1499);
    await service.refundNow('EG-1', 'admin@x');
    expect(prisma.orderEvent.create.mock.calls[0][0].data).toMatchObject({ actor: 'admin@x', note: 'Refund started from admin' });
    expect(orders.refundCancelled).toHaveBeenCalledWith('EG-1', true);
  });
});
