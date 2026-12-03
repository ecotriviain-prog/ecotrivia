import { NotFoundException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { ProductsService } from './products.service';

const catalogRow = {
  id: '11111111-1111-4111-8111-111111111111',
  slug: 'bypass-pruning-shears',
  name: 'Bypass Pruning Shears',
  description: 'Sharp.',
  price: new Prisma.Decimal('649.00'),
  compareAtPrice: new Prisma.Decimal('799.00'),
  discountPercent: 19,
  categoryId: '22222222-2222-4222-8222-222222222222',
  categorySlug: 'garden-tools',
  categoryName: 'Garden Tools',
  imageUrl: null,
  stock: 50,
  inStock: true,
  rating: new Prisma.Decimal('4.7'),
  reviewCount: 24,
  tags: ['pruning'],
  isFeatured: false,
  createdAt: new Date('2026-01-05T00:00:00Z'),
  updatedAt: new Date('2026-01-05T00:00:00Z'),
};

describe('ProductsService', () => {
  let service: ProductsService;
  let catalog: { findMany: jest.Mock; count: jest.Mock; findUnique: jest.Mock };
  let categories: { idsForShop: jest.Mock };

  beforeEach(() => {
    catalog = {
      findMany: jest.fn().mockResolvedValue([catalogRow]),
      count: jest.fn().mockResolvedValue(1),
      findUnique: jest.fn().mockResolvedValue(null),
    };
    categories = { idsForShop: jest.fn().mockResolvedValue(['plant-care-id', 'garden-tools-id']) };
    service = new ProductsService(
      { productCatalog: catalog } as unknown as PrismaService,
      categories as unknown as CategoriesService,
    );
  });

  it('filters by a category and everything below it, and maps decimals to numbers', async () => {
    const { items, total } = await service.findAll({ category: 'plant-care' });
    expect(categories.idsForShop).toHaveBeenCalledWith('plant-care');
    expect(catalog.findMany.mock.calls[0][0].where).toEqual({ categoryId: { in: ['plant-care-id', 'garden-tools-id'] } });
    expect(items[0]).toMatchObject({ price: 649, compareAtPrice: 799, rating: 4.7, imageUrl: undefined });
    expect(total).toBe(1);
  });

  it('404s for an unknown category', async () => {
    categories.idsForShop.mockRejectedValue(new NotFoundException());
    await expect(service.findAll({ category: 'nope' })).rejects.toThrow(NotFoundException);
    expect(catalog.findMany).not.toHaveBeenCalled();
  });

  it('lists only discounted products for the sale filter', async () => {
    await service.findAll({ sale: true });
    expect(catalog.findMany.mock.calls[0][0].where).toEqual({ discountPercent: { gt: 0 } });
  });

  it('sorts by price ascending with a stable tiebreak', async () => {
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
    expect(catalog.findMany.mock.calls[0][0].where).toEqual({
      OR: [{ name: { contains: 'Shears', mode: 'insensitive' } }, { tags: { has: 'shears' } }],
      price: { gte: 100, lte: 700 },
    });
  });

  it('throws for an unknown slug', async () => {
    await expect(service.findBySlug('nope')).rejects.toThrow('not found');
  });

  it('treats a non-UUID id as not found without querying', async () => {
    await expect(service.findById('prod-1')).rejects.toThrow(NotFoundException);
    expect(catalog.findUnique).not.toHaveBeenCalled();
  });
});
