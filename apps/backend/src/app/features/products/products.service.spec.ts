import { NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MediaService } from '../media/media.service';
import { ProductsService } from './products.service';

const catalogRow = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: 'bypass-pruning-shears',
  name: 'Bypass Pruning Shears',
  status: 'ACTIVE',
  badge: 'BESTSELLER',
  categoryId: '22222222-2222-4222-8222-222222222222',
  categorySlug: 'garden-tools',
  categoryName: 'Garden Tools',
  price: new Prisma.Decimal('649.00'),
  compareAtPrice: new Prisma.Decimal('799.00'),
  maxPrice: new Prisma.Decimal('899.00'),
  discountPercent: 18,
  variantCount: 2,
  defaultVariantId: '33333333-3333-4333-8333-333333333333',
  stock: 50,
  inStock: true,
  lowStockCount: 0,
  imageCount: 1,
  cardImages: [{ alt: 'Shears', width: 1200, height: 1200, variants: [{ width: 400, height: 400, key: 'products/abc-400.webp' }] }],
  tags: ['pruning'],
  isFeatured: false,
  createdAt: new Date('2026-01-05T00:00:00Z'),
  updatedAt: new Date('2026-01-05T00:00:00Z'),
};

const ON_STORE = { status: 'ACTIVE', variantCount: { gt: 0 } };

describe('ProductsService', () => {
  let service: ProductsService;
  let catalog: { findMany: jest.Mock; count: jest.Mock; findFirst: jest.Mock };
  let categories: { idsForShop: jest.Mock; visibleIds: jest.Mock; trail: jest.Mock };

  beforeEach(() => {
    catalog = {
      findMany: jest.fn().mockResolvedValue([catalogRow]),
      count: jest.fn().mockResolvedValue(1),
      findFirst: jest.fn().mockResolvedValue(null),
    };
    categories = {
      idsForShop: jest.fn().mockResolvedValue(['plant-care-id', 'garden-tools-id']),
      visibleIds: jest.fn().mockResolvedValue(['all-visible']),
      trail: jest.fn().mockResolvedValue([]),
    };
    const media = { urlsFor: (v: { width: number; height: number; key: string }[]) => v.map((x) => ({ ...x, url: `/m/${x.key}` })) };
    service = new ProductsService(
      { productCatalog: catalog } as unknown as PrismaService,
      categories as unknown as CategoriesService,
      media as unknown as MediaService,
      { forProduct: jest.fn() } as never,
      { ratingsFor: jest.fn().mockResolvedValue(new Map()), summary: jest.fn() } as never,
    );
  });

  it('lists active products of a category and everything below it, mapping decimals and photos', async () => {
    const { items, total } = await service.findAll({ category: 'plant-care' });
    expect(categories.idsForShop).toHaveBeenCalledWith('plant-care');
    expect(catalog.findMany.mock.calls[0][0].where).toEqual({ ...ON_STORE, categoryId: { in: ['plant-care-id', 'garden-tools-id'] } });
    expect(items[0]).toMatchObject({ price: 649, compareAtPrice: 799, maxPrice: 899, badge: 'BESTSELLER', variantCount: 2 });
    expect(items[0].photos[0].variants[0].url).toBe('/m/products/abc-400.webp');
    expect(items[0]).not.toHaveProperty('rating');
    expect(total).toBe(1);
  });

  it('without a category, lists only visible categories', async () => {
    await service.findAll({});
    expect(catalog.findMany.mock.calls[0][0].where).toEqual({ ...ON_STORE, categoryId: { in: ['all-visible'] } });
  });

  it('404s for an unknown category', async () => {
    categories.idsForShop.mockRejectedValue(new NotFoundException());
    await expect(service.findAll({ category: 'nope' })).rejects.toThrow(NotFoundException);
    expect(catalog.findMany).not.toHaveBeenCalled();
  });

  it('lists only discounted products for the sale filter', async () => {
    await service.findAll({ sale: true });
    expect(catalog.findMany.mock.calls[0][0].where).toMatchObject({ discountPercent: { gt: 0 } });
  });

  it('sorts by lowest price with a stable tiebreak', async () => {
    await service.findAll({ sort: 'price-asc' });
    expect(catalog.findMany.mock.calls[0][0].orderBy).toEqual([{ price: 'asc' }, { id: 'asc' }]);
  });

  it('paginates with skip/take', async () => {
    const { page, pageSize } = await service.findAll({ page: 2, pageSize: 5 });
    expect(catalog.findMany.mock.calls[0][0]).toMatchObject({ skip: 5, take: 5 });
    expect({ page, pageSize }).toEqual({ page: 2, pageSize: 5 });
  });

  it('builds search + price range filters', async () => {
    await service.findAll({ search: ' Shears ', minPrice: 100, maxPrice: 700 });
    expect(catalog.findMany.mock.calls[0][0].where).toMatchObject({
      OR: [
        { name: { contains: 'Shears', mode: 'insensitive' } },
        { categoryName: { contains: 'Shears', mode: 'insensitive' } },
        { tags: { has: 'shears' } },
      ],
      price: { gte: 100, lte: 700 },
    });
  });

  it('404s for a slug that is not on the store (draft, archived, hidden category)', async () => {
    await expect(service.findBySlug('nope')).rejects.toThrow(NotFoundException);
    expect(catalog.findFirst.mock.calls[0][0].where).toEqual({ slug: 'nope', ...ON_STORE, categoryId: { in: ['all-visible'] } });
  });
});
