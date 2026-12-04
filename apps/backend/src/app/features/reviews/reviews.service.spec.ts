import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { reviewAuthorName } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { MediaService } from '../media/media.service';
import { ReviewsService } from './reviews.service';

const USER = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const PRODUCT = '33333333-3333-4333-8333-333333333333';
const PHOTO = '44444444-4444-4444-8444-444444444444';

describe('ReviewsService', () => {
  let prisma: Record<string, Record<string, jest.Mock> | jest.Mock>;
  let tx: Record<string, Record<string, jest.Mock>>;
  let media: { removeIfUnused: jest.Mock; toAsset: jest.Mock };
  let service: ReviewsService;
  const m = (model: string) => prisma[model] as Record<string, jest.Mock>;

  beforeEach(() => {
    tx = {
      review: { create: jest.fn().mockResolvedValue({ id: 'r1' }), update: jest.fn().mockResolvedValue({ id: 'r1' }) },
      reviewPhoto: { deleteMany: jest.fn(), createMany: jest.fn() },
    };
    prisma = {
      product: { findFirst: jest.fn().mockResolvedValue({ id: PRODUCT }) },
      orderItem: { count: jest.fn().mockResolvedValue(1) },
      order: { count: jest.fn().mockResolvedValue(1) },
      user: { findUniqueOrThrow: jest.fn().mockResolvedValue({ name: 'Asha Kumar' }) },
      review: { findUnique: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]), count: jest.fn().mockResolvedValue(0) },
      mediaAsset: { findMany: jest.fn().mockResolvedValue([]), findUnique: jest.fn() },
      productRating: { findUnique: jest.fn().mockResolvedValue(null) },
      $transaction: jest.fn((fn: (t: unknown) => unknown) => fn(tx)),
    };
    media = { removeIfUnused: jest.fn().mockResolvedValue(true), toAsset: jest.fn().mockReturnValue({ variants: [] }) };
    service = new ReviewsService(prisma as unknown as PrismaService, media as unknown as MediaService);
  });

  const dto = (over = {}) => ({ rating: 5, title: null, body: 'Healthy plant, well packed.', photoIds: [], ...over });

  it('only customers with a delivered order of the product may review it', async () => {
    m('orderItem').count.mockResolvedValue(0);
    await expect(service.save(USER, 'snake-plant', dto())).rejects.toThrow(ForbiddenException);
    expect(m('orderItem').count.mock.calls[0][0].where).toEqual({ productId: PRODUCT, order: { userId: USER, status: 'DELIVERED' } });
    expect(tx.review.create).not.toHaveBeenCalled();
  });

  it('writes the review under a short public name, with photos in order', async () => {
    m('mediaAsset').findMany.mockResolvedValue([{ id: PHOTO, kind: 'review', uploadedById: USER, reviewPhotos: [] }]);
    await service.save(USER, 'snake-plant', dto({ photoIds: [PHOTO] }));
    expect(tx.review.create.mock.calls[0][0].data).toMatchObject({ productId: PRODUCT, userId: USER, rating: 5, authorName: 'Asha K.' });
    expect(tx.reviewPhoto.createMany).toHaveBeenCalledWith({ data: [{ reviewId: 'r1', mediaId: PHOTO, position: 0 }] });
  });

  it("refuses someone else's photo, a non-review image, or one on another review", async () => {
    for (const row of [
      { id: PHOTO, kind: 'review', uploadedById: OTHER, reviewPhotos: [] },
      { id: PHOTO, kind: 'product', uploadedById: USER, reviewPhotos: [] },
      { id: PHOTO, kind: 'review', uploadedById: USER, reviewPhotos: [{ review: { productId: 'other-product', userId: USER } }] },
    ]) {
      m('mediaAsset').findMany.mockResolvedValue([row]);
      await expect(service.save(USER, 'snake-plant', dto({ photoIds: [PHOTO] }))).rejects.toThrow('One of the photos is missing');
    }
  });

  it('editing keeps one review and deletes photos taken off it', async () => {
    m('review').findUnique.mockResolvedValue({ id: 'r1', rating: 5, body: 'Old text here', authorName: 'Asha K.', status: 'PUBLISHED', createdAt: new Date(), photos: [{ mediaId: PHOTO, media: {} }] });
    await service.save(USER, 'snake-plant', dto({ rating: 3 }));
    expect(tx.review.update).toHaveBeenCalled();
    expect(tx.review.create).not.toHaveBeenCalled();
    expect(media.removeIfUnused).toHaveBeenCalledWith(PHOTO);
  });

  it('lists only published reviews; "with photos" needs at least one', async () => {
    await service.list('snake-plant', 'photos', 2);
    const q = m('review').findMany.mock.calls[0][0];
    expect(q.where).toEqual({ productId: PRODUCT, status: 'PUBLISHED', photos: { some: {} } });
    expect(q.skip).toBe(5);
  });

  it('404s for a product that is not on the store', async () => {
    m('product').findFirst.mockResolvedValue(null);
    await expect(service.list('draft-thing')).rejects.toThrow(NotFoundException);
  });

  it("a customer can't discard another customer's upload", async () => {
    m('mediaAsset').findUnique.mockResolvedValue({ uploadedById: OTHER });
    await expect(service.discardPhoto(USER, PHOTO)).rejects.toThrow(NotFoundException);
    expect(media.removeIfUnused).not.toHaveBeenCalled();
  });

  it('photo uploads need a delivered order', async () => {
    m('order').count.mockResolvedValue(0);
    await expect(service.assertMayUpload(USER)).rejects.toThrow(ForbiddenException);
  });
});

describe('reviewAuthorName', () => {
  it('shows first name and last initial', () => {
    expect(reviewAuthorName('  asha   devi kumar ')).toBe('asha K.');
    expect(reviewAuthorName('Ravi')).toBe('Ravi');
    expect(reviewAuthorName('')).toBe('Customer');
  });
});
