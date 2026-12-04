import { Injectable, NotFoundException } from '@nestjs/common';
import { AdminSubscriber, AdminSubscriberList, SubscribeSource, SubscriberStatus } from '@ecotrivia/shared-utility';
import type { NewsletterSubscriber, Prisma } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { AdminSubscriberQueryDto, SubscribeDto } from './newsletter.dto';

const PAGE_SIZE = 50;

/** Newsletter list: shoppers sign up from the footer or home page; the team views and exports it. */
@Injectable()
export class NewsletterService {
  constructor(private readonly prisma: PrismaService) {}

  /** Adds the email, or switches an unsubscribed one back on. Same answer either way. */
  async subscribe(dto: SubscribeDto): Promise<void> {
    await this.prisma.newsletterSubscriber.upsert({
      where: { email: dto.email },
      create: { email: dto.email, source: dto.source },
      update: { status: 'SUBSCRIBED', unsubscribedAt: null },
    });
  }

  async list(q: AdminSubscriberQueryDto): Promise<AdminSubscriberList> {
    const page = q.page ?? 1;
    const where = this.where(q);
    const [rows, total, subscribedCount] = await Promise.all([
      this.prisma.newsletterSubscriber.findMany({ where, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
      this.prisma.newsletterSubscriber.count({ where }),
      this.prisma.newsletterSubscriber.count({ where: { status: 'SUBSCRIBED' } }),
    ]);
    return { items: rows.map(toAdmin), total, page, pageSize: PAGE_SIZE, subscribedCount };
  }

  /** Everyone matching the filter as CSV (email, status, source, signed up, unsubscribed), oldest first. */
  async csv(q: AdminSubscriberQueryDto): Promise<string> {
    const rows = await this.prisma.newsletterSubscriber.findMany({ where: this.where(q), orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });
    const cell = (v: string) => (/[",\n]/.test(v) || /^[=+\-@]/.test(v) ? `"${v.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""')}"` : v);
    const lines = rows.map((r) =>
      [r.email, r.status, r.source, r.createdAt.toISOString(), r.unsubscribedAt?.toISOString() ?? ''].map(cell).join(','),
    );
    return ['email,status,source,signed_up,unsubscribed', ...lines].join('\n') + '\n';
  }

  async setStatus(id: string, status: SubscriberStatus): Promise<AdminSubscriber> {
    await this.find(id);
    const row = await this.prisma.newsletterSubscriber.update({
      where: { id },
      data: { status, unsubscribedAt: status === 'UNSUBSCRIBED' ? new Date() : null },
    });
    return toAdmin(row);
  }

  async remove(id: string): Promise<void> {
    await this.find(id);
    await this.prisma.newsletterSubscriber.delete({ where: { id } });
  }

  private where(q: AdminSubscriberQueryDto): Prisma.NewsletterSubscriberWhereInput {
    return {
      ...(q.status && { status: q.status }),
      ...(q.search && { email: { contains: q.search.toLowerCase() } }),
    };
  }

  private async find(id: string) {
    const row = isUuid(id) ? await this.prisma.newsletterSubscriber.findUnique({ where: { id }, select: { id: true } }) : null;
    if (!row) throw new NotFoundException('Subscriber not found');
  }
}

const toAdmin = (r: NewsletterSubscriber): AdminSubscriber => ({
  id: r.id,
  email: r.email,
  status: r.status,
  source: r.source as SubscribeSource,
  createdAt: r.createdAt.toISOString(),
  ...(r.unsubscribedAt && { unsubscribedAt: r.unsubscribedAt.toISOString() }),
});
