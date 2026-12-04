import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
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
  bundleItems: [],
  description: '',
  status: 'DRAFT',
  badge: null,
  categoryId: '22222222-2222-4222-8222-222222222222',
  options: [],
  variants: [{ options: [], price: 299, stock: 10 }],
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
    service = new AdminProductsService(prisma as unknown as PrismaService, media as unknown as MediaService, categories as unknown as CategoriesService, { assertExists: jest.fn() } as never);
  });

  it('refuses to put a product on the store without a photo', async () => {
    await expect(service.create(input({ status: 'ACTIVE' }))).rejects.toThrow('Add at least one photo');
    expect(prisma.product.create).not.toHaveBeenCalled();
  });

  it('refuses an original price that is not higher than the price', async () => {
    const dto = input({ variants: [{ options: [], price: 299, compareAtPrice: 299, stock: 1 }] });
    await expect(service.create(dto)).rejects.toThrow(BadRequestException);
  });

  describe('options', () => {
    const size = { name: 'Size', swatches: false, values: [{ name: 'Small' }, { name: 'Large' }] };
    const colour = { name: 'Colour', swatches: true, values: [{ name: 'White', color: '#FFFFFF' }, { name: 'Black', color: '#000000' }] };
    const v = (...options: string[]) => ({ options, price: 299, stock: 1 });

    it('names variants from their values, in the option spelling, and lower-cases colours', async () => {
      await service.create(input({ options: [size, colour], variants: [v('small', 'WHITE'), v('Large', 'Black')] })).catch(() => undefined); // the mock returns no row
      const data = prisma.product.create.mock.calls[0][0].data;
      expect(data.variants.create.map((x: { name: string; optionValues: string[] }) => [x.name, x.optionValues])).toEqual([
        ['Small / White', ['Small', 'White']],
        ['Large / Black', ['Large', 'Black']],
      ]);
      expect(data.options[1].values[0].color).toBe('#ffffff');
    });

    it('refuses repeated choices, unknown values and missing swatch colours', async () => {
      await expect(service.create(input({ options: [size], variants: [v('Small'), v('small')] }))).rejects.toThrow('same choices');
      await expect(service.create(input({ options: [size], variants: [v('Medium')] }))).rejects.toThrow('not a value of Size');
      await expect(service.create(input({ options: [size, colour], variants: [v('Small')] }))).rejects.toThrow('one value for each option');
      const noColour = { ...colour, values: [{ name: 'White' }] };
      await expect(service.create(input({ options: [noColour], variants: [v('White')] }))).rejects.toThrow('pick a colour');
      await expect(service.create(input({ variants: [v(), v()] }))).rejects.toThrow('Add an option');
    });

    it("refuses a variant photo that is not one of the product's photos", async () => {
      const dto = input({ options: [size], variants: [{ ...v('Small'), imageId: IMG }] });
      await expect(service.create(dto)).rejects.toThrow("one of this product's photos");
    });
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

  describe('bundles', () => {
    const PLANT = '22222222-2222-4222-8222-222222222222';
    const item = (productId = PLANT, variantId: string | null = null, quantity = 1) => ({ productId, variantId, quantity });
    beforeEach(() => categories.productTypeOf.mockResolvedValue(undefined));

    it('only bundles include products', async () => {
      await expect(service.create(input({ bundleItems: [item()] }))).rejects.toThrow('Only bundles');
    });

    it('refuses bundles in bundles, the same line twice, unknown variants, and an empty bundle on the store', async () => {
      prisma.product.findMany = jest.fn().mockResolvedValue([{ id: PLANT, name: 'Gift Box', type: 'BUNDLE', variants: [] }]);
      await expect(service.create(input({ type: 'BUNDLE', bundleItems: [item()] }))).rejects.toThrow("bundles can't include bundles");
      await expect(service.create(input({ type: 'BUNDLE', bundleItems: [item(), item()] }))).rejects.toThrow('twice');
      prisma.product.findMany = jest.fn().mockResolvedValue([{ id: PLANT, name: 'Snake Plant', type: 'PLANT', variants: [{ id: 'v1' }] }]);
      await expect(service.create(input({ type: 'BUNDLE', bundleItems: [item(PLANT, '33333333-3333-4333-8333-333333333333')] }))).rejects.toThrow('no longer exists');
      await expect(service.create(input({ type: 'BUNDLE', status: 'ACTIVE', photos: [{ imageId: IMG, alt: 'Gift set' }] }))).rejects.toThrow('Add the products');
    });
  });

  describe('frequently bought together', () => {
    const POT = '55555555-5555-4555-8555-555555555555';
    const V1 = '66666666-6666-4666-8666-666666666666';
    const pick = (productId = POT, variantId: string | null = null) => ({ productId, variantId });

    it('refuses the same product twice, the product itself, and unknown products', async () => {
      await expect(service.create(input({ companions: [pick(), pick()] }))).rejects.toThrow('twice');
      prisma.product.findUnique.mockResolvedValue({ id: ID, slug: 'snake-plant', variants: [], images: [] });
      await expect(service.update(ID, input({ companions: [pick(ID)] }))).rejects.toThrow('itself');
      prisma.product.findMany = jest.fn().mockResolvedValue([]);
      await expect(service.create(input({ companions: [pick()] }))).rejects.toThrow('no longer exists');
    });

    it('needs an exact option when the product has several, and that option must exist', async () => {
      prisma.product.findMany = jest.fn().mockResolvedValue([{ id: POT, name: 'Spiro Pot', variants: [{ id: V1 }, { id: 'v2' }] }]);
      await expect(service.create(input({ companions: [pick()] }))).rejects.toThrow('Choose which option of “Spiro Pot”');
      await expect(service.create(input({ companions: [pick(POT, '77777777-7777-4777-8777-777777777777')] }))).rejects.toThrow('no longer exists');
    });

    it('saves companions in order', async () => {
      prisma.product.findMany = jest.fn().mockResolvedValue([{ id: POT, name: 'Spiro Pot', variants: [{ id: V1 }, { id: 'v2' }] }]);
      prisma.product.create.mockRejectedValue(new Error('stop'));
      await expect(service.create(input({ companions: [pick(POT, V1)] }))).rejects.toThrow('stop');
      expect(prisma.product.create.mock.calls[0][0].data.companions).toEqual({ create: [{ companionId: POT, variantId: V1, position: 0 }] });
    });
  });

  it('saves the "More about" article blocks in order', async () => {
    prisma.product.create.mockRejectedValue(new Error('stop'));
    const story = [{ heading: 'Why drainage matters', text: 'Roots need air.\n\nWet soil rots them.' }, { heading: 'Tips', text: 'Mix in perlite.' }];
    await expect(service.create(input({ story }))).rejects.toThrow('stop');
    expect(prisma.product.create.mock.calls[0][0].data.story).toEqual(story);
  });

  describe('bulk pricing', () => {
    const tier = (min: number, max: number | null, percentOff: number) => ({ min, max, percentOff });

    it('refuses bands that overlap, an open band before the last, and too many perks', async () => {
      await expect(service.create(input({ bulkPricing: { tiers: [tier(30, 50, 10), tier(50, 100, 20)], perks: [] } }))).rejects.toThrow('starts inside band 1');
      await expect(service.create(input({ bulkPricing: { tiers: [tier(30, null, 10), tier(60, 100, 20)], perks: [] } }))).rejects.toThrow('only the last band');
      await expect(service.create(input({ bulkPricing: { tiers: [tier(30, 50, 10)], perks: ['a', 'b', 'c', 'd', 'e'] } }))).rejects.toThrow('At most 4 perks');
    });

    it('saves tidied bands and perks, and null when switched off', async () => {
      prisma.product.create.mockRejectedValue(new Error('stop'));
      const bulkPricing = { tiers: [tier(30, 50, 25), tier(51, null, 34)], perks: [' GST invoice available ', ''] };
      await expect(service.create(input({ bulkPricing }))).rejects.toThrow('stop');
      expect(prisma.product.create.mock.calls[0][0].data.bulkPricing).toEqual({ tiers: bulkPricing.tiers, perks: ['GST invoice available'] });
      await expect(service.create(input())).rejects.toThrow('stop');
      expect(prisma.product.create.mock.calls[1][0].data.bulkPricing).toBe(Prisma.DbNull);
    });
  });

  it('will not delete a product that is inside a bundle', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: ID, images: [], variants: [], highlights: [], inBundles: [{ bundle: { id: 'b', name: 'Starter Kit' } }], _count: { orderItems: 0 } });
    await expect(service.remove(ID)).rejects.toThrow('Starter Kit');
  });

  it('will not delete an ordered product (archive instead)', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: ID, images: [], variants: [], highlights: [], inBundles: [], _count: { orderItems: 2 } });
    await expect(service.remove(ID)).rejects.toThrow(ConflictException);
    expect(prisma.product.delete).not.toHaveBeenCalled();
  });

  it('deletes an unordered product and frees its photos', async () => {
    prisma.product.findUnique.mockResolvedValue({ id: ID, images: [{ mediaId: IMG }], variants: [], highlights: [], inBundles: [], _count: { orderItems: 0 } });
    await service.remove(ID);
    expect(prisma.product.delete).toHaveBeenCalledWith({ where: { id: ID } });
    expect(media.removeIfUnused).toHaveBeenCalledWith(IMG);
  });
});
