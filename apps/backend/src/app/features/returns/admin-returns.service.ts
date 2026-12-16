import { BadRequestException, ConflictException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import {
  AdminReturn,
  AdminReturnList,
  DEFAULT_PAGE_SIZE,
  formatPrice,
  RETURN_ACTION_STATUS,
  RETURN_GROUPS,
  RETURN_STATUS_LABEL,
  ReturnGroup,
  returnActions,
  returnSendsItemsBack,
} from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../mail/mail.service';
import { RefundSettled, RefundsService } from '../payments/refunds.service';
import { AdminReturnQueryDto, ReturnActionDto } from './dto/admin-return.dto';
import { isPaidOnline, RETURN_INCLUDE, ReturnsService } from './returns.service';

const FULL = {
  ...RETURN_INCLUDE,
  events: { orderBy: { createdAt: 'asc' } },
  order: { select: { email: true, shippingAddress: true, paymentMethod: true, items: true } },
} satisfies Prisma.ReturnRequestInclude;
type FullRow = Prisma.ReturnRequestGetPayload<{ include: typeof FULL }>;

const GROUPS = Object.keys(RETURN_GROUPS) as ReturnGroup[];
const nameOf = (address: unknown) => (address as { fullName?: string } | null)?.fullName ?? '';

/** What the button did, for the "can't" message. */
const DONE: Record<keyof typeof RETURN_ACTION_STATUS, string> = {
  APPROVE: 'approved',
  REJECT: 'rejected',
  RECEIVED: 'marked received',
  REPLACED: 'marked replaced',
  REFUND: 'refunded',
  REFUND_BY_HAND: 'refunded',
};

/**
 * The team's side of returns: the list (with how many wait for an answer), each order's requests
 * with their history, and the steps: approve or reject (with a note the customer sees), items
 * received, replacement sent. Each step is recorded and emailed to the customer.
 */
@Injectable()
export class AdminReturnsService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly returns: ReturnsService,
    private readonly mail: MailService,
    private readonly refunds: RefundsService,
  ) {}

  onModuleInit() {
    this.refunds.onSettled((e) => this.refundSettled(e));
  }

  async list(query: AdminReturnQueryDto): Promise<AdminReturnList> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    const term = query.search?.trim();
    const match: Prisma.ReturnRequestWhereInput = term
      ? {
          OR: [
            { id: { contains: term, mode: 'insensitive' } },
            { orderId: { contains: term, mode: 'insensitive' } },
            { order: { email: { contains: term, mode: 'insensitive' } } },
          ],
        }
      : {};
    const where = { ...match, ...(query.group && { status: { in: [...RETURN_GROUPS[query.group]] } }) };

    const [rows, total, grouped] = await Promise.all([
      this.prisma.returnRequest.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { items: true, _count: { select: { photos: true } }, order: { select: { email: true, shippingAddress: true } } },
      }),
      this.prisma.returnRequest.count({ where }),
      this.prisma.returnRequest.groupBy({ by: ['status'], where: match, _count: { _all: true } }),
    ]);
    const counts = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<ReturnGroup, number>;
    for (const g of grouped) {
      const group = GROUPS.find((k) => (RETURN_GROUPS[k] as readonly string[]).includes(g.status));
      if (group) counts[group] += g._count._all;
    }

    return {
      items: rows.map((r) => ({
        id: r.id,
        orderId: r.orderId,
        createdAt: r.createdAt.toISOString(),
        status: r.status,
        reason: r.reason,
        resolution: r.resolution,
        customerName: nameOf(r.order.shippingAddress),
        email: r.order.email,
        itemCount: r.items.reduce((n, i) => n + i.quantity, 0),
        plants: r.items.every((i) => i.isPlant),
        photoCount: r._count.photos,
        refundAmount: r.refundAmount.toNumber(),
      })),
      total,
      page,
      pageSize,
      counts,
    };
  }

  /** Every request on an order, newest first. */
  async forOrder(orderId: string): Promise<AdminReturn[]> {
    const rows = await this.prisma.returnRequest.findMany({ where: { orderId }, orderBy: { createdAt: 'desc' }, include: FULL });
    return rows.map((r) => this.toAdmin(r));
  }

  /**
   * Approve / reject / received / replacement sent / refund (through Razorpay, or paid by hand).
   * Refused if the request moved on meanwhile. Each step is logged and emailed to the customer.
   */
  async act(id: string, dto: ReturnActionDto, actor: string): Promise<AdminReturn> {
    const row = await this.load(id);
    const before = this.toAdmin(row);
    if (!before.actions.includes(dto.action)) {
      throw new BadRequestException(`This request is ${RETURN_STATUS_LABEL[row.status].toLowerCase()}, so it can’t be ${DONE[dto.action]}.`);
    }
    if (dto.action === 'REJECT' && !dto.note) throw new BadRequestException('Tell the customer why the request wasn’t accepted.');
    if (dto.action === 'REFUND_BY_HAND' && !dto.reference && row.refundAmount.gt(0)) {
      throw new BadRequestException('Add the UPI transaction reference of the refund you sent.');
    }

    let eventNote = dto.note;
    if (dto.action === 'REFUND' && row.refundAmount.gt(0)) {
      const result = await this.refunds.refundReturn(row.orderId, id, row.refundAmount);
      if (result.outcome === 'failed') {
        // Nothing changes for the customer; the team sees why and can retry or refund by hand.
        await this.prisma.returnEvent.create({ data: { returnId: id, status: row.status, note: `Razorpay refund failed: ${result.error}`, actor } });
        return this.toAdmin(await this.load(id));
      }
      eventNote = [`Refund of ${formatPrice(row.refundAmount.toNumber())} started through Razorpay`, dto.note].filter(Boolean).join('\n');
    }
    if (dto.action === 'REFUND_BY_HAND') {
      eventNote = [`Refunded ${formatPrice(row.refundAmount.toNumber())} by hand${dto.reference ? ` · ref ${dto.reference}` : ''}`, dto.note].filter(Boolean).join('\n');
    }

    const status = RETURN_ACTION_STATUS[dto.action];
    const decides = dto.action === 'APPROVE' || dto.action === 'REJECT';
    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.returnRequest.updateMany({
        where: { id, status: row.status },
        data: {
          status,
          ...(dto.note && { teamNote: dto.note }),
          ...(decides && { decidedAt: new Date(), decidedBy: actor }),
          ...(dto.action === 'REFUND_BY_HAND' && { refundReference: dto.reference ?? '-', refundedAt: new Date() }),
        },
      });
      if (!count) throw new ConflictException('This request was just changed by someone else. Reload to see it.');
      await tx.returnEvent.create({ data: { returnId: id, status, note: eventNote ?? null, actor } });
    });

    const request = this.toAdmin(await this.load(id));
    this.mail.sendReturnUpdated(this.contact(row), request, dto.action);
    return request;
  }

  /**
   * A return's Razorpay refund settled later: done → the customer hears the money is back;
   * failed → the request goes back to waiting for its refund, for the team to retry or pay by hand.
   */
  private async refundSettled(e: RefundSettled): Promise<void> {
    if (!e.returnId) return;
    const row = await this.prisma.returnRequest.findUnique({ where: { id: e.returnId }, include: FULL });
    if (!row) return;
    if (e.status === 'PROCESSED') {
      this.mail.sendReturnRefunded(this.contact(row), this.toAdmin(row));
      return;
    }
    if (row.status !== 'REFUNDED' || row.refundedAt) return;
    const back = returnSendsItemsBack(this.returns.toRequest(row, row.order.items)) ? 'RECEIVED' : 'APPROVED';
    await this.prisma.$transaction([
      this.prisma.returnRequest.updateMany({ where: { id: row.id, status: 'REFUNDED' }, data: { status: back } }),
      this.prisma.returnEvent.create({
        data: { returnId: row.id, status: back, note: 'Razorpay couldn’t complete the refund: refund it again or by hand.', actor: 'Razorpay' },
      }),
    ]);
  }

  private async load(id: string): Promise<FullRow> {
    const row = await this.prisma.returnRequest.findUnique({ where: { id }, include: FULL });
    if (!row) throw new NotFoundException('Return request not found');
    return row;
  }

  private contact(row: FullRow) {
    return { orderId: row.orderId, name: nameOf(row.order.shippingAddress), email: row.order.email };
  }

  private toAdmin(row: FullRow): AdminReturn {
    const request = this.returns.toRequest(row, row.order.items);
    const paidOnline = isPaidOnline(row.order);
    return {
      ...request,
      events: row.events.map((e) => ({ status: e.status, note: e.note ?? undefined, by: e.actor ?? undefined, at: e.createdAt.toISOString() })),
      actions: returnActions(request, paidOnline),
      paidOnline,
      refundError: row.refund?.status === 'FAILED' ? (row.refund.error ?? 'Razorpay could not refund it') : undefined,
    };
  }
}
