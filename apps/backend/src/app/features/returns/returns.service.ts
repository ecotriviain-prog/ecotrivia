import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import {
  AdminStoreSettings,
  OrderReturns,
  RETURN_ACTIVE,
  ReturnableLine,
  ReturnRefund,
  ReturnRequest,
  returnReason,
} from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../storage/storage.service';
import { MailService } from '../../mail/mail.service';
import { MediaService } from '../media/media.service';
import { SettingsService } from '../settings/settings.service';
import { ReturnDto } from './dto/return.dto';

const DAY = 86_400_000;
const ACTIVE = { status: { in: RETURN_ACTIVE } } satisfies Prisma.ReturnRequestWhereInput;
export const RETURN_INCLUDE = {
  items: { orderBy: { lineNo: 'asc' } },
  photos: { orderBy: { position: 'asc' }, include: { media: true } },
  refund: true,
} satisfies Prisma.ReturnRequestInclude;

/** Paid online orders are refunded through Razorpay; cash on delivery by hand, to the customer's UPI ID. */
export const isPaidOnline = (order: { paymentMethod: string }) => order.paymentMethod !== 'COD';

/** The money for a return as the shopper sees it (a failed Razorpay attempt is the team's to sort out). */
function refundOf(row: ReturnRow): ReturnRefund | undefined {
  if (row.refundedAt && row.refundReference) {
    return { method: 'BY_HAND', status: 'REFUNDED', amount: row.refundAmount.toNumber(), reference: row.refundReference, at: row.refundedAt.toISOString() };
  }
  const r = row.refund;
  if (!r || r.status === 'FAILED') return undefined;
  return {
    method: 'RAZORPAY',
    status: r.status === 'PROCESSED' ? 'REFUNDED' : 'STARTED',
    amount: r.amount.toNumber(),
    reference: r.providerRefundId ?? undefined,
    at: (r.processedAt ?? r.createdAt).toISOString(),
  };
}
export type ReturnRow = Prisma.ReturnRequestGetPayload<{ include: typeof RETURN_INCLUDE }>;

const ORDER_INCLUDE = {
  items: { orderBy: { lineNo: 'asc' }, include: { product: { select: { type: true } } } },
  events: { where: { status: 'DELIVERED' }, orderBy: { createdAt: 'asc' }, take: 1 },
  returns: { orderBy: { createdAt: 'desc' }, include: RETURN_INCLUDE },
} satisfies Prisma.OrderInclude;
type OrderRow = Prisma.OrderGetPayload<{ include: typeof ORDER_INCLUDE }>;
type OrderItemRow = OrderRow['items'][number];

/**
 * Returns after delivery (policy in shared-utility returns.ts). Plants: damaged / dead / wrong, with
 * photos, within the plant-guarantee window, replaced or refunded. Other items: within the returns
 * window. A line can't be asked about twice beyond what was ordered. The team decides each request.
 */
@Injectable()
export class ReturnsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
    private readonly storage: StorageService,
    private readonly media: MediaService,
    private readonly mail: MailService,
  ) {}

  /** What the shopper can still return on an order, and their requests so far. */
  async forOrder(orderId: string, userId: string): Promise<OrderReturns> {
    const order = await this.loadOrder(orderId, userId);
    const s = await this.settings.get();
    return {
      deliveredAt: order.events[0]?.createdAt.toISOString(),
      returnFee: s.returnsDays !== null ? s.returnFee : 0,
      paidOnline: isPaidOnline(order),
      lines: this.lines(order, s, Date.now()),
      requests: order.returns.map((r) => this.toRequest(r, order.items)),
    };
  }

  async create(orderId: string, userId: string, dto: ReturnDto): Promise<ReturnRequest> {
    const order = await this.loadOrder(orderId, userId);
    const s = await this.settings.get();
    const lines = this.lines(order, s, Date.now());
    const reason = returnReason(dto.reason);

    // One entry per line (repeats added up).
    const wanted = new Map<number, number>();
    for (const i of dto.items) wanted.set(i.lineNo, (wanted.get(i.lineNo) ?? 0) + i.quantity);
    const picked = [...wanted].map(([lineNo, quantity]) => {
      const line = lines.find((l) => l.lineNo === lineNo);
      if (!line) throw new BadRequestException('One of the items isn’t on this order');
      if (line.available < quantity) {
        throw new BadRequestException(line.available ? `Only ${line.available} of “${line.name}” can be returned` : `“${line.name}”: ${line.why}`);
      }
      return { line, quantity };
    });

    const plants = picked.some((p) => p.line.isPlant);
    const others = picked.some((p) => !p.line.isPlant);
    if (plants && !reason.plants) {
      throw new BadRequestException('Live plants can’t be sent back. Report a plant only if it arrived damaged, dead or wrong.');
    }
    if (others && !reason.others) throw new BadRequestException(`“${reason.label}” is only for plants.`);
    if (dto.resolution === 'REPLACEMENT' && others) throw new BadRequestException('Replacements are for plants. Choose a refund for other items.');
    if (reason.photos && !dto.photoIds.length) throw new BadRequestException('Please add at least one photo of the problem.');
    const upi = dto.resolution === 'REFUND' && !isPaidOnline(order) ? dto.refundUpi : undefined;
    if (dto.resolution === 'REFUND' && !isPaidOnline(order) && !upi) {
      throw new BadRequestException('You paid cash on delivery: tell us the UPI ID to send your refund to.');
    }
    await this.checkPhotos(dto.photoIds, userId);

    const itemsTotal = picked.reduce((sum, p) => sum + p.line.unitPrice * p.quantity, 0);
    const fee = reason.fee ? Math.min(s.returnFee, itemsTotal) : 0;
    const refundAmount = dto.resolution === 'REFUND' ? itemsTotal - fee : 0;
    const id = `RT-${randomBytes(4).toString('hex').toUpperCase()}`;

    await this.prisma.$transaction(async (tx) => {
      // Checked again inside the transaction, so a double tap can't ask for the same item twice.
      const used = await tx.returnItem.groupBy({
        by: ['lineNo'],
        where: { lineNo: { in: [...wanted.keys()] }, request: { orderId, ...ACTIVE } },
        _sum: { quantity: true },
      });
      for (const p of picked) {
        const taken = used.find((u) => u.lineNo === p.line.lineNo)?._sum.quantity ?? 0;
        if (taken + p.quantity > p.line.ordered) throw new ConflictException('These items were just added to another request. Reload to see it.');
      }
      await tx.returnRequest.create({
        data: {
          id,
          orderId,
          userId,
          reason: dto.reason,
          resolution: dto.resolution,
          details: dto.details ?? null,
          refundUpi: upi ?? null,
          itemsTotal,
          fee,
          refundAmount,
          items: { create: picked.map((p) => ({ lineNo: p.line.lineNo, quantity: p.quantity, unitPrice: p.line.unitPrice, isPlant: p.line.isPlant })) },
          photos: { create: dto.photoIds.map((mediaId, position) => ({ mediaId, position })) },
          events: { create: { status: 'REQUESTED', actor: 'Customer' } },
        },
      });
    });
    const request = await this.get(id, userId);
    const address = order.shippingAddress as { fullName?: string } | null;
    this.mail.sendReturnRequested({ orderId, name: address?.fullName ?? '', email: order.email }, request);
    return request;
  }

  /** The shopper takes a request back while the team hasn't decided yet. */
  async withdraw(id: string, userId: string): Promise<ReturnRequest> {
    const row = await this.prisma.returnRequest.findUnique({ where: { id } });
    if (!row || row.userId !== userId) throw new NotFoundException('Return request not found');
    await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.returnRequest.updateMany({ where: { id, status: 'REQUESTED' }, data: { status: 'WITHDRAWN' } });
      if (!count) throw new BadRequestException('This request has already been looked at, so it can’t be withdrawn. Contact us if you need to change it.');
      await tx.returnEvent.create({ data: { returnId: id, status: 'WITHDRAWN', actor: 'Customer' } });
    });
    return this.get(id, userId);
  }

  /** Return photos: only customers with a delivered order may upload. */
  async assertMayUpload(userId: string): Promise<void> {
    const delivered = await this.prisma.order.count({ where: { userId, status: 'DELIVERED' } });
    if (!delivered) throw new ForbiddenException('You can add photos once you have received an order.');
  }

  /** The customer drops a photo they uploaded but didn't send. */
  async discardPhoto(userId: string, mediaId: string): Promise<void> {
    const row = isUuid(mediaId) ? await this.prisma.mediaAsset.findUnique({ where: { id: mediaId }, select: { uploadedById: true, kind: true } }) : null;
    if (!row || row.uploadedById !== userId || row.kind !== 'return') throw new NotFoundException('Photo not found');
    if (!(await this.media.removeIfUnused(mediaId))) throw new BadRequestException('This photo is on a return request, so it was kept.');
  }

  async get(id: string, userId: string): Promise<ReturnRequest> {
    const row = await this.prisma.returnRequest.findUnique({ where: { id }, include: { ...RETURN_INCLUDE, order: { include: { items: true } } } });
    if (!row || row.userId !== userId) throw new NotFoundException('Return request not found');
    return this.toRequest(row, row.order.items);
  }

  /** A stored request as the API returns it (names and photos from the order's lines). */
  toRequest(row: ReturnRow, orderItems: Pick<OrderItemRow, 'lineNo' | 'productName' | 'variantName' | 'imageKey'>[]): ReturnRequest {
    return {
      id: row.id,
      orderId: row.orderId,
      status: row.status,
      reason: row.reason,
      resolution: row.resolution,
      details: row.details ?? undefined,
      items: row.items.map((i) => {
        const line = orderItems.find((o) => o.lineNo === i.lineNo);
        return {
          lineNo: i.lineNo,
          name: line?.productName ?? 'Item',
          variantName: line?.variantName ?? undefined,
          imageUrl: line?.imageKey ? this.storage.publicUrl(line.imageKey) : undefined,
          unitPrice: i.unitPrice.toNumber(),
          quantity: i.quantity,
          isPlant: i.isPlant,
        };
      }),
      photos: row.photos.map((p) => this.media.toAsset(p.media)),
      itemsTotal: row.itemsTotal.toNumber(),
      fee: row.fee.toNumber(),
      refundAmount: row.refundAmount.toNumber(),
      teamNote: row.teamNote ?? undefined,
      refundUpi: row.refundUpi ?? undefined,
      refund: refundOf(row),
      createdAt: row.createdAt.toISOString(),
      decidedAt: row.decidedAt?.toISOString(),
    };
  }

  private async loadOrder(orderId: string, userId: string): Promise<OrderRow> {
    const order = await this.prisma.order.findUnique({ where: { id: orderId }, include: ORDER_INCLUDE });
    if (!order || order.userId !== userId) throw new NotFoundException('Order not found');
    return order;
  }

  /** Each line: how much can still be asked about, until when, or why not. */
  private lines(order: OrderRow, s: AdminStoreSettings, now: number): ReturnableLine[] {
    const delivered = order.events[0]?.createdAt;
    const used = new Map<number, number>();
    for (const r of order.returns) {
      if (!RETURN_ACTIVE.includes(r.status)) continue;
      for (const i of r.items) used.set(i.lineNo, (used.get(i.lineNo) ?? 0) + i.quantity);
    }
    return order.items.map((i) => {
      const isPlant = i.product?.type === 'PLANT';
      const days = isPlant ? s.guaranteeDays : s.returnsDays;
      const until = delivered && days !== null ? new Date(delivered.getTime() + days * DAY) : undefined;
      const left = i.quantity - (used.get(i.lineNo) ?? 0);
      let why: string | undefined;
      if (order.status !== 'DELIVERED') why = 'Returns open once the order is delivered.';
      else if (days === null) why = isPlant ? 'Plant damage reports aren’t open right now. Please contact us.' : 'Returns aren’t open right now. Please contact us.';
      else if (!until) why = 'Please contact us about this item.';
      else if (now > until.getTime()) {
        why = isPlant ? `Plant damage had to be reported within ${days} days of delivery.` : `Returns closed ${days} days after delivery.`;
      } else if (left <= 0) why = 'Already in a return request.';
      return {
        lineNo: i.lineNo,
        name: i.productName,
        variantName: i.variantName ?? undefined,
        imageUrl: i.imageKey ? this.storage.publicUrl(i.imageKey) : undefined,
        unitPrice: i.unitPrice.toNumber(),
        isPlant,
        ordered: i.quantity,
        available: why ? 0 : left,
        until: until?.toISOString(),
        why,
      };
    });
  }

  /** Each photo: a return photo this customer uploaded and hasn't used on another request. */
  private async checkPhotos(ids: string[], userId: string): Promise<void> {
    if (new Set(ids).size !== ids.length) throw new BadRequestException('The same photo was added twice');
    if (!ids.length) return;
    const rows = await this.prisma.mediaAsset.findMany({ where: { id: { in: ids } }, select: { id: true, kind: true, uploadedById: true, _count: { select: { returnPhotos: true } } } });
    const ok = rows.filter((r) => r.kind === 'return' && r.uploadedById === userId && r._count.returnPhotos === 0);
    if (ok.length !== ids.length) throw new BadRequestException('One of the photos couldn’t be used. Please add it again.');
  }
}
