import { BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MediaService } from '../media/media.service';
import { AdminProductsService } from './admin-products.service';
import { SaveProductDto } from './dto/product.dto';

const ID = '11111111-1111-4111-8111-111111111111';
const IMG = '44444444-4444-4444-8444-444444444444';

const input = (over: Partial<SaveProductDto> = {}): SaveProductDto => ({
  name: 'Snake Plant',
  type: 'PLANT',
  tagline: null,
  attributes: {},
  faqs: [],
  description: '',
  status: 'DRAFT',
  badge: null,
  categoryId: '22222222-2222-4222-8222-222222222222',
  optionLabel: null,
  variants: [{ name: 'Default', price: 299, stock: 10 }],
  photos: [],
  highlights: [],
  tags: [],
  isFeatured: false,
  ...over,
});

describe('AdminProductsService rules', () => {
  let service: AdminProductsService;
  let prisma: Record<string, Record<string, jest.Mock>>;
  let media: { removeIfUnused: jest.Mock };
  let categories: { productTypeOf: jest.Mock };

  beforeEach(() => {
    prisma = {
      product: { findUnique: jest.fn(), count: jest.fn().mockResolvedValue(0), findMany: jest.fn().mockResolvedValue([]), create: jest.fn(), delete: jest.fn() },
      category: { count: jest.fn().mockResolvedValue(1) },
      mediaAsset: { count: jest.fn().mockResolvedValue(1) },
    };
    media = { removeIfUnused: jest.fn() };
    categories = { productTypeOf: jest.fn().mockResolvedValue('PLANT') };
    service = new AdminProductsService(prisma as unknown as PrismaService, media as unknown as MediaService, categories as unknown as CategoriesService);
  });

  it('refuses to put a product on the store without a photo', async () => {
    await expect(service.create(input({ status: 'ACTIVE' }))).rejects.toThrow('Add at least one photo');
    expect(prisma.product.create).not.toHaveBeenCalled();
  });

  it('refuses an original price that is not higher than the price', async () => {
    const dto = input({ variants: [{ name: 'Default', price: 299, compareAtPrice: 299, stock: 1 }] });
    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
  });

  it('refuses two options with the same name', async () => {
    const dto = input({ variants: [{ name: 'Small', price: 1, stock: 1 }, { name: 'small', price: 2, stock: 1 }] });
    await expect(service.create(dto)).rejects.toThrow('same name');
  });

  it('refuses photos that are not product photos', async () => {
    prisma.mediaAsset.count.mockResolvedValue(0);
    await expect(service.create(input({ photos: [{ imageId: IMG, alt: 'Snake plant' }] }))).rejects.toThrow('not a product photo');
  });

  it('refuses a type that does not match the category', async () => {
    categories.productTypeOf.mockResolvedValue('SEED');
    await expect(service.create(input())).rejects.toThrow('Seeds products, not Plant');
  });

  it('refuses details that do not belong to the type, or are out of range', async () => {
    await expect(service.create(input({ attributes: { germination: 70 } }))).rejects.toThrow('not a plant detail');
    await expect(service.create(input({ attributes: { height: { min: 40, max: 30 } } }))).rejects.toThrow('must not be smaller');
    await expect(service.create(input({ attributes: { light: 'Moonlight' } }))).rejects.toThrow('listed options');
  });

  it('will not delete an ordered product (archive instead)', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: ID, images: [], variants: [], highlights: [], _count: { orderItems: 2 } });
    await expect(service.remove(ID)).rejects.toThrow(ConflictException);
    expect(prisma.product.delete).not.toHaveBeenCalled();
  });

  it('deletes an unordered product and frees its photos', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: ID, images: [{ mediaId: IMG }], variants: [], highlights: [], _count: { orderItems: 0 } });
    await service.remove(ID);
    expect(prisma.product.delete).toHaveBeenCalledWith({ where: { id: ID } });
    expect(media.removeIfUnused).toHaveBeenCalledWith(IMG);
  });
});
