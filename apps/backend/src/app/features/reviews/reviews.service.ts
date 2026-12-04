import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminReview, MyReviewState, Paginated, ProductReviews, RatingSummary, Review, REVIEW_LIMITS as L, ReviewSort,
  ReviewStatus, reviewAuthorName,
} from '@ecotrivia/shared-utility';
import type { Prisma } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MediaService } from '../media/media.service';
import { AdminReviewQueryDto, SaveReviewDto } from './dto/review.dto';

const WITH_PHOTOS = { photos: { orderBy: { position: 'asc' }, include: { media: true } } } satisfies Prisma.ReviewInclude;
type Row = Prisma.ReviewGetPayload<{ include: typeof WITH_PHOTOS }>;

const ORDER: Record<ReviewSort, Prisma.ReviewOrderByWithRelationInput[]> = {
  recent: [{ createdAt: 'desc' }],
  highest: [{ rating: 'desc' }, { createdAt: 'desc' }],
  lowest: [{ rating: 'asc' }, { createdAt: 'desc' }],
  photos: [{ createdAt: 'desc' }],
};

/**
 * Product reviews. Only customers who received the product (a delivered order with it) may write one,
 * one per product; it shows at once and the team can hide it.
 */
@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  /** Star summary for one product, or undefined with no published reviews. */
  async summary(productId: string): Promise<RatingSummary | undefined> {
    const r = await this.prisma.productRating.findUnique({ where: { productId } });
    return r ? toSummary(r) : undefined;
  }

  /** { productId → { average, count } } for product cards. */
  async ratingsFor(productIds: string[]): Promise<Map<string, { average: number; count: number }>> {
    if (!productIds.length) return new Map();
    const rows = await this.prisma.productRating.findMany({ where: { productId: { in: productIds } } });
    return new Map(rows.map((r) => [r.productId, { average: r.average, count: r.reviewCount }]));
  }

  /** Published reviews of an on-store product, a page at a time, with the summary. */
  async list(slug: string, sort: ReviewSort = 'recent', page = 1): Promise<ProductReviews> {
    const product = await this.liveProduct(slug);
    const where: Prisma.ReviewWhereInput = { productId: product.id, status: 'PUBLISHED', ...(sort === 'photos' && { photos: { some: {} } }) };
    const pageSize = L.pageSize;
    const [rows, total, summary] = await Promise.all([
      this.prisma.review.findMany({ where, include: WITH_PHOTOS, orderBy: [...ORDER[sort], { id: 'asc' }], skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.review.count({ where }),
      this.summary(product.id),
    ]);
    return { items: rows.map((r) => this.toReview(r)), total, page, pageSize, summary };
  }

  /** Whether the signed-in customer may review this product, and their review if written. */
  async mine(userId: string, slug: string): Promise<MyReviewState> {
    const product = await this.liveProduct(slug);
    const [canReview, row] = await Promise.all([
      this.received(userId, product.id),
      this.prisma.review.findUnique({ where: { productId_userId: { productId: product.id, userId } }, include: WITH_PHOTOS }),
    ]);
    return { canReview, ...(row && { review: { ...this.toReview(row), status: row.status } }) };
  }

  /** Writes or updates the customer's review of a product they received. */
  async save(userId: string, slug: string, dto: SaveReviewDto): Promise<MyReviewState> {
    const product = await this.liveProduct(slug);
    if (!(await this.received(userId, product.id))) {
      throw new ForbiddenException('You can review this product once an order with it has been delivered to you.');
    }
    const photoIds = await this.checkPhotos(userId, dto.photoIds, product.id);
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true } });
    const current = await this.prisma.review.findUnique({
      where: { productId_userId: { productId: product.id, userId } },
      include: { photos: true },
    });
    const data = { rating: dto.rating, title: dto.title || null, body: dto.body, authorName: reviewAuthorName(user.name) };

    await this.prisma.$transaction(async (tx) => {
      const review = current
        ? await tx.review.update({ where: { id: current.id }, data })
        : await tx.review.create({ data: { ...data, productId: product.id, userId } });
      await tx.reviewPhoto.deleteMany({ where: { reviewId: review.id } });
      if (photoIds.length) await tx.reviewPhoto.createMany({ data: photoIds.map((mediaId, position) => ({ reviewId: review.id, mediaId, position })) });
    });
    // Photos taken off the review are deleted.
    for (const p of current?.photos ?? []) if (!photoIds.includes(p.mediaId)) await this.media.removeIfUnused(p.mediaId);
    return this.mine(userId, slug);
  }

  /** The customer deletes their own review (and its photos). */
  async removeMine(userId: string, slug: string): Promise<void> {
    const product = await this.liveProduct(slug);
    const row = await this.prisma.review.findUnique({ where: { productId_userId: { productId: product.id, userId } }, include: { photos: true } });
    if (!row) throw new NotFoundException('Review not found');
    await this.removeRow(row.id, row.photos.map((p) => p.mediaId));
  }

  /** Customer photo upload: only for someone who has received at least one order. */
  async assertMayUpload(userId: string): Promise<void> {
    const delivered = await this.prisma.order.count({ where: { userId, status: 'DELIVERED' } });
    if (!delivered) throw new ForbiddenException('You can add photos once you have received an order.');
  }

  /** The customer drops a photo they uploaded but didn't keep. */
  async discardPhoto(userId: string, mediaId: string): Promise<void> {
    const row = isUuid(mediaId) ? await this.prisma.mediaAsset.findUnique({ where: { id: mediaId }, select: { uploadedById: true } }) : null;
    if (!row || row.uploadedById !== userId) throw new NotFoundException('Photo not found');
    if (!(await this.media.removeIfUnused(mediaId))) throw new BadRequestException('This photo is on your review. Remove it there first.');
  }

  // ─── Admin ────────────────────────────────────────────────────────────────

  async adminList(q: AdminReviewQueryDto): Promise<Paginated<AdminReview>> {
    const pageSize = 20;
    const page = q.page ?? 1;
    const s = q.search;
    const where: Prisma.ReviewWhereInput = {
      ...(q.status && { status: q.status }),
      ...(s && {
        OR: [
          { body: { contains: s, mode: 'insensitive' } },
          { title: { contains: s, mode: 'insensitive' } },
          { authorName: { contains: s, mode: 'insensitive' } },
          { product: { name: { contains: s, mode: 'insensitive' } } },
          { user: { email: { contains: s, mode: 'insensitive' } } },
        ],
      }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.review.findMany({
        where,
        include: { ...WITH_PHOTOS, product: { select: { id: true, name: true, slug: true } }, user: { select: { email: true } } },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.review.count({ where }),
    ]);
    return {
      items: rows.map((r) => ({ ...this.toReview(r), status: r.status, product: r.product, customerEmail: r.user.email })),
      total,
      page,
      pageSize,
    };
  }

  async setStatus(id: string, status: ReviewStatus): Promise<void> {
    if (!isUuid(id) || !(await this.prisma.review.count({ where: { id } }))) throw new NotFoundException('Review not found');
    await this.prisma.review.update({ where: { id }, data: { status } });
  }

  async adminRemove(id: string): Promise<void> {
    const row = isUuid(id) ? await this.prisma.review.findUnique({ where: { id }, include: { photos: true } }) : null;
    if (!row) throw new NotFoundException('Review not found');
    await this.removeRow(row.id, row.photos.map((p) => p.mediaId));
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private async removeRow(id: string, mediaIds: string[]) {
    await this.prisma.review.delete({ where: { id } });
    for (const m of mediaIds) await this.media.removeIfUnused(m);
  }

  private async liveProduct(slug: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, status: 'ACTIVE' }, select: { id: true } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  /** A delivered order of theirs includes this product. */
  private async received(userId: string, productId: string): Promise<boolean> {
    const n = await this.prisma.orderItem.count({ where: { productId, order: { userId, status: 'DELIVERED' } } });
    return n > 0;
  }

  /** Photos must be review photos this customer uploaded, not on another review. */
  private async checkPhotos(userId: string, ids: string[], productId: string): Promise<string[]> {
    if (new Set(ids).size !== ids.length) throw new BadRequestException('The same photo is added twice');
    if (!ids.length) return [];
    const rows = await this.prisma.mediaAsset.findMany({
      where: { id: { in: ids } },
      select: { id: true, kind: true, uploadedById: true, reviewPhotos: { select: { review: { select: { productId: true, userId: true } } } } },
    });
    for (const id of ids) {
      const m = rows.find((r) => r.id === id);
      const elsewhere = m?.reviewPhotos.some((p) => p.review.productId !== productId || p.review.userId !== userId);
      if (!m || m.kind !== 'review' || m.uploadedById !== userId || elsewhere) {
        throw new BadRequestException('One of the photos is missing. Please add it again.');
      }
    }
    return ids;
  }

  private toReview(r: Row): Review {
    return {
      id: r.id,
      rating: r.rating,
      ...(r.title && { title: r.title }),
      body: r.body,
      authorName: r.authorName,
      createdAt: r.createdAt.toISOString(),
      photos: r.photos.map((p) => ({ id: p.mediaId, variants: this.media.toAsset(p.media).variants })),
    };
  }
}

const toSummary = (r: { reviewCount: number; average: number; stars5: number; stars4: number; stars3: number; stars2: number; stars1: number; photoCount: number }): RatingSummary => ({
  average: r.average,
  count: r.reviewCount,
  stars: [r.stars5, r.stars4, r.stars3, r.stars2, r.stars1],
  photoCount: r.photoCount,
});
