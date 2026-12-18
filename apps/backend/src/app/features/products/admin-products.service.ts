import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminProduct,
  CompanionInput,
  AdminProductRow,
  BulkPricing,
  cleanAttributes,
  cleanBulkPricing,
  DEFAULT_VARIANT_NAME,
  optionProblems,
  ProductOption,
  variantNameOf,
  DEFAULT_PAGE_SIZE,
  PRODUCT_TYPE_SPECS,
  ProductAttributes,
  ProductFaq,
  ProductStoryBlock,
  Paginated,
  ProductBadge,
  ProductStatus,
  slugify,
} from '@ecotrivia/shared-utility';
import { Prisma } from '../../../generated/prisma/client';
import { isUuid, toNumber } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MediaService } from '../media/media.service';
import { SizeGuidesService } from '../size-guides/size-guides.service';
import { AdminProductQueryDto, SaveProductDto } from './dto/product.dto';
import { StoredPhoto } from './product-mappers';

const FULL = {
  variants: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] },
  images: { orderBy: [{ position: 'asc' }, { createdAt: 'asc' }], include: { media: true } },
  highlights: { orderBy: { position: 'asc' } },
  bundleItems: {
    orderBy: { position: 'asc' },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          status: true,
          images: { orderBy: { position: 'asc' }, take: 1, select: { media: { select: { variants: true } } } },
          variants: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], select: { id: true, name: true, price: true } },
        },
      },
    },
  },
  companions: {
    orderBy: { position: 'asc' },
    include: {
      companion: {
        select: {
          id: true,
          name: true,
          status: true,
          images: { orderBy: { position: 'asc' }, take: 1, select: { media: { select: { variants: true } } } },
          variants: { orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }], select: { id: true, name: true, price: true } },
        },
      },
    },
  },
  inBundles: { include: { bundle: { select: { id: true, name: true } } } },
  extraCategories: { select: { categoryId: true }, orderBy: { createdAt: 'asc' } },
  _count: { select: { orderItems: true } },
} satisfies Prisma.ProductInclude;
type FullRow = Prisma.ProductGetPayload<{ include: typeof FULL }>;

/**
 * Admin product management: writes `ingestdb.products` with its variants, photos and highlights.
 * Rules: an ACTIVE product needs a photo and a price; an ordered product can be archived but never deleted.
 */
@Injectable()
export class AdminProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly categories: CategoriesService,
    private readonly sizeGuides: SizeGuidesService,
  ) {}

  async list(query: AdminProductQueryDto): Promise<Paginated<AdminProductRow>> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    const term = query.search?.trim();
    const where: Prisma.ProductCatalogWhereInput = {
      ...(query.categoryId && { categoryId: { in: await this.withDescendants(query.categoryId) } }),
      ...(query.status && { status: query.status }),
      ...(query.lowStock && { OR: [{ lowStockCount: { gt: 0 } }, { stock: 0 }] }),
      ...(term && {
        AND: [
          {
            OR: [
              { name: { contains: term, mode: 'insensitive' } },
              { slug: { contains: term.toLowerCase() } },
              { id: { in: await this.idsWithSku(term) } },
            ],
          },
        ],
      }),
    };
    const [rows, total] = await Promise.all([
      this.prisma.productCatalog.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.productCatalog.count({ where }),
    ]);
    const items = rows.map((r): AdminProductRow => {
      const main = (r.cardImages as unknown as StoredPhoto[])[0];
      return {
        id: r.id,
        slug: r.slug,
        name: r.name,
        status: r.status,
        badge: (r.badge ?? undefined) as ProductBadge | undefined,
        categoryId: r.categoryId,
        categoryName: r.categoryName,
        thumbnail: main ? this.media.urlsFor(main.variants) : undefined,
        imageCount: r.imageCount,
        price: toNumber(r.price),
        maxPrice: toNumber(r.maxPrice),
        variantCount: r.variantCount,
        stock: r.stock,
        lowStockCount: r.lowStockCount,
        isFeatured: r.isFeatured,
        updatedAt: r.updatedAt.toISOString(),
      };
    });
    return { items, total, page, pageSize };
  }

  async get(id: string): Promise<AdminProduct> {
    return this.toAdmin(await this.findRow(id));
  }

  async create(dto: SaveProductDto): Promise<AdminProduct> {
    if (dto.variants.some((v) => v.id)) throw new BadRequestException('A new product has no saved options yet');
    const { attributes, options, variants, bulkPricing, extraCategoryIds } = await this.check(dto, null);
    const slug = dto.slug ? await this.assertSlugFree(dto.slug) : await this.freeSlug(slugify(dto.name));
    const { id } = await this.write(() =>
      this.prisma.product.create({
        data: {
          ...scalars(dto, attributes, options, bulkPricing),
          slug,
          variants: { create: variants.map((v, i) => variantData(v, i)) },
          images: { create: dto.photos.map((p, position) => ({ mediaId: p.imageId, alt: p.alt, position })) },
          highlights: { create: dto.highlights.map((h, position) => ({ ...h, position })) },
          bundleItems: { create: dto.bundleItems.map((b, position) => ({ ...bundleData(b), position })) },
          companions: { create: (dto.companions ?? []).map((c, position) => ({ companionId: c.productId, variantId: c.variantId, position })) },
          extraCategories: { create: extraCategoryIds.map((categoryId) => ({ categoryId })) },
        },
      }),
    );
    return this.get(id);
  }

  async update(id: string, dto: SaveProductDto): Promise<AdminProduct> {
    const current = await this.findRow(id);
    const own = new Set(current.variants.map((v) => v.id));
    const stranger = dto.variants.find((v) => v.id && !own.has(v.id));
    if (stranger) throw new BadRequestException('One of the options belongs to another product. Reload the page.');
    const { attributes, options, variants, bulkPricing, extraCategoryIds } = await this.check(dto, id);
    const slug = dto.slug && dto.slug !== current.slug ? await this.assertSlugFree(dto.slug) : current.slug;

    const keep = new Set(dto.variants.flatMap((v) => (v.id ? [v.id] : [])));
    await this.write(() =>
      this.prisma.$transaction(async (tx) => {
        await tx.product.update({ where: { id }, data: { ...scalars(dto, attributes, options, bulkPricing), slug } });
        // Removed options (cart lines using them go too; past orders keep their snapshot).
        await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: [...keep] } } });
        // Clear kept SKUs and choices first so two variants can swap them in one save.
        await tx.productVariant.updateMany({ where: { productId: id }, data: { sku: null } });
        await tx.$executeRaw`UPDATE "ingestdb"."product_variants" SET "option_values" = ARRAY["id"::text] WHERE "product_id" = ${id}::uuid`;
        for (const [i, v] of variants.entries()) {
          if (v.id) await tx.productVariant.update({ where: { id: v.id }, data: variantData(v, i) });
          else await tx.productVariant.create({ data: { ...variantData(v, i), productId: id } });
        }
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: dto.photos.map((p, position) => ({ productId: id, mediaId: p.imageId, alt: p.alt, position })),
        });
        await tx.productHighlight.deleteMany({ where: { productId: id } });
        await tx.productHighlight.createMany({
          data: dto.highlights.map((h, position) => ({ productId: id, ...h, position })),
        });
        await tx.bundleItem.deleteMany({ where: { bundleId: id } });
        await tx.bundleItem.createMany({
          data: dto.bundleItems.map((b, position) => ({ bundleId: id, ...bundleData(b), position })),
        });
        await tx.productCompanion.deleteMany({ where: { productId: id } });
        await tx.productCompanion.createMany({
          data: (dto.companions ?? []).map((c, position) => ({ productId: id, companionId: c.productId, variantId: c.variantId, position })),
        });
        await tx.productExtraCategory.deleteMany({ where: { productId: id, categoryId: { notIn: extraCategoryIds } } });
        await tx.productExtraCategory.createMany({ data: extraCategoryIds.map((categoryId) => ({ productId: id, categoryId })), skipDuplicates: true });
      }),
    );

    // Photos taken off the product: delete their files unless something else uses them.
    const kept = new Set(dto.photos.map((p) => p.imageId));
    for (const img of current.images) if (!kept.has(img.mediaId)) await this.media.removeIfUnused(img.mediaId);
    return this.get(id);
  }

  async setStatus(id: string, status: ProductStatus): Promise<AdminProduct> {
    const row = await this.findRow(id);
    if (status === 'ACTIVE') assertSellable(row.images.length, row.variants.length);
    await this.prisma.product.update({ where: { id }, data: { status } });
    return this.get(id);
  }

  async remove(id: string): Promise<void> {
    const row = await this.findRow(id);
    if (row._count.orderItems > 0) {
      throw new ConflictException('This product has been ordered, so it is kept for order history. Archive it instead.');
    }
    if (row.inBundles.length) {
      const names = [...new Set(row.inBundles.map((b) => `“${b.bundle.name}”`))].join(', ');
      throw new ConflictException(`This product is in the bundle ${names}. Take it out of the bundle first, or archive it instead.`);
    }
    await this.prisma.product.delete({ where: { id } });
    for (const img of row.images) await this.media.removeIfUnused(img.mediaId);
  }

  // ── helpers ──

  private async findRow(id: string): Promise<FullRow> {
    const row = isUuid(id) ? await this.prisma.product.findUnique({ where: { id }, include: FULL }) : null;
    if (!row) throw new NotFoundException('Product not found');
    return row;
  }

  /** Checks that need the database or look across fields; returns tidied details, options and variants. */
  private async check(dto: SaveProductDto, id: string | null) {
    if (dto.status === 'ACTIVE') assertSellable(dto.photos.length, dto.variants.length);

    // The category decides the type (when it has one), and the type decides the details.
    const want = await this.categories.productTypeOf(dto.categoryId);
    if (want && want !== dto.type) {
      throw new BadRequestException(
        `Products in this category are ${PRODUCT_TYPE_SPECS[want].label} products, not ${PRODUCT_TYPE_SPECS[dto.type].label}`,
      );
    }
    const { value: attributes, errors } = cleanAttributes(dto.type, dto.attributes);
    const problems = Object.values(errors);
    if (problems.length) throw new BadRequestException(problems.join('. '));

    // Options: tidy, check, then store each variant's values in the option's own spelling.
    const options: ProductOption[] = dto.options.map((o) => ({
      name: o.name.trim(),
      swatches: o.swatches,
      values: o.values.map((v) => ({ name: v.name.trim(), ...(o.swatches && v.color && { color: v.color.toLowerCase() }) })),
    }));
    if (!options.length && dto.variants.length > 1) throw new BadRequestException('Add an option (e.g. Size) to sell more than one variant');
    const optionError = optionProblems(options, dto.variants.map((v) => v.options))[0];
    if (optionError) throw new BadRequestException(optionError);
    const photoIds = new Set(dto.photos.map((p) => p.imageId));
    const variants = dto.variants.map((v) => {
      const values = v.options.map((val, i) => options[i].values.find((ov) => ov.name.toLowerCase() === val.toLowerCase())!.name);
      if (v.imageId && !photoIds.has(v.imageId)) throw new BadRequestException(`“${variantNameOf(values)}”: its photo must be one of this product's photos`);
      return { ...v, options: values, name: variantNameOf(values, DEFAULT_VARIANT_NAME) };
    });

    const skus = dto.variants.flatMap((v) => (v.sku ? [v.sku.toLowerCase()] : []));
    if (new Set(skus).size !== skus.length) throw new BadRequestException('Two variants have the same SKU');
    for (const v of variants) {
      if (v.compareAtPrice != null && v.compareAtPrice <= v.price) {
        throw new BadRequestException(`"${v.name}": the original price must be higher than the selling price`);
      }
    }

    // Corporate gifting: bands must rise without overlapping; only the last may be open-ended.
    let bulkPricing: BulkPricing | null = null;
    if (dto.bulkPricing) {
      const bulk = cleanBulkPricing(dto.bulkPricing);
      if (bulk.error) throw new BadRequestException(`Bulk pricing: ${bulk.error}`);
      bulkPricing = bulk.value!;
    }

    await this.checkBundle(dto, id);
    await this.checkCompanions(dto.companions ?? [], id);
    await this.sizeGuides.assertExists(dto.sizeGuideId);

    const category = await this.prisma.category.count({ where: { id: dto.categoryId } });
    if (!category) throw new BadRequestException('Choose a category');
    // "Also show in": real categories other than its own, each once.
    const extraCategoryIds = [...new Set(dto.extraCategoryIds ?? [])].filter((c) => c !== dto.categoryId);
    if (extraCategoryIds.length) {
      const found = await this.prisma.category.count({ where: { id: { in: extraCategoryIds } } });
      if (found !== extraCategoryIds.length) throw new BadRequestException('One of the "Also show in" categories no longer exists. Reload the page.');
    }

    const ids = dto.photos.map((p) => p.imageId);
    if (new Set(ids).size !== ids.length) throw new BadRequestException('The same photo is added twice');
    if (ids.length) {
      const found = await this.prisma.mediaAsset.count({ where: { id: { in: ids }, kind: 'product' } });
      if (found !== ids.length) throw new BadRequestException('A photo is missing or is not a product photo. Upload it again.');
    }
    return { attributes, options, variants, bulkPricing, extraCategoryIds };
  }

  /** Only bundles include products; each item is a real, non-bundle product (and one of its variants). */
  private async checkBundle(dto: SaveProductDto, id: string | null) {
    if (dto.type !== 'BUNDLE') {
      if (dto.bundleItems.length) throw new BadRequestException('Only bundles can include other products');
      return;
    }
    if (id && (await this.prisma.bundleItem.count({ where: { productId: id } }))) {
      throw new BadRequestException('This product is inside another bundle, so it cannot be a bundle itself');
    }
    if (dto.status === 'ACTIVE' && !dto.bundleItems.length) {
      throw new BadRequestException("Add the products in this bundle before putting it on the store");
    }
    const keys = dto.bundleItems.map((b) => `${b.productId}:${b.variantId ?? ''}`);
    if (new Set(keys).size !== keys.length) throw new BadRequestException('The same product is in the bundle twice: change its quantity instead');
    if (id && dto.bundleItems.some((b) => b.productId === id)) throw new BadRequestException("A bundle can't include itself");

    const ids = [...new Set(dto.bundleItems.map((b) => b.productId))];
    const found = await this.prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, type: true, variants: { select: { id: true } } },
    });
    for (const b of dto.bundleItems) {
      const p = found.find((x) => x.id === b.productId);
      if (!p) throw new BadRequestException('A product in the bundle no longer exists. Reload the page.');
      if (p.type === 'BUNDLE') throw new BadRequestException(`“${p.name}” is a bundle itself; bundles can't include bundles`);
      if (b.variantId && !p.variants.some((v) => v.id === b.variantId)) {
        throw new BadRequestException(`The chosen option of “${p.name}” no longer exists. Reload the page.`);
      }
    }
  }

  /** "Frequently bought together": other real products, each once, as an exact option when it has several. */
  private async checkCompanions(list: CompanionInput[], id: string | null) {
    if (!list.length) return;
    const ids = list.map((c) => c.productId);
    if (new Set(ids).size !== ids.length) throw new BadRequestException('The same product is in “Frequently bought together” twice');
    if (id && ids.includes(id)) throw new BadRequestException('A product can’t be bought together with itself');
    const found = await this.prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, variants: { select: { id: true } } } });
    for (const c of list) {
      const p = found.find((x) => x.id === c.productId);
      if (!p) throw new BadRequestException('A product in “Frequently bought together” no longer exists. Reload the page.');
      if (c.variantId && !p.variants.some((v) => v.id === c.variantId)) {
        throw new BadRequestException(`The chosen option of “${p.name}” no longer exists. Reload the page.`);
      }
      if (!c.variantId && p.variants.length > 1) throw new BadRequestException(`Choose which option of “${p.name}” shoppers get`);
    }
  }

  /** Runs a write, turning a duplicate SKU / slug into a clear message. */
  private async write<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const target = JSON.stringify(err.meta ?? {});
        if (target.includes('sku')) throw new ConflictException('That SKU is already used by another product');
        throw new ConflictException('That web address (slug) is already used by another product');
      }
      throw err;
    }
  }

  private async assertSlugFree(slug: string): Promise<string> {
    if (await this.prisma.product.count({ where: { slug } })) {
      throw new ConflictException(`The web address "${slug}" is already used by another product`);
    }
    return slug;
  }

  /** name-slug, then name-slug-2, -3 … */
  private async freeSlug(base: string): Promise<string> {
    const root = base || 'product';
    const taken = new Set(
      (await this.prisma.product.findMany({ where: { slug: { startsWith: root } }, select: { slug: true } })).map((p) => p.slug),
    );
    for (let n = 1; ; n++) {
      const slug = n === 1 ? root : `${root}-${n}`;
      if (!taken.has(slug)) return slug;
    }
  }

  private async withDescendants(id: string): Promise<string[]> {
    const all = await this.prisma.category.findMany({ select: { id: true, parentId: true } });
    const ids = [id];
    for (let i = 0; i < ids.length; i++) for (const c of all) if (c.parentId === ids[i]) ids.push(c.id);
    return ids;
  }

  private async idsWithSku(term: string): Promise<string[]> {
    const rows = await this.prisma.productVariant.findMany({
      where: { sku: { contains: term, mode: 'insensitive' } },
      select: { productId: true },
      take: 200,
    });
    return [...new Set(rows.map((r) => r.productId))];
  }

  private toAdmin(row: FullRow): AdminProduct {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      type: row.type,
      tagline: row.tagline ?? undefined,
      description: row.description,
      status: row.status,
      badge: row.badge ?? undefined,
      categoryId: row.categoryId,
      extraCategoryIds: row.extraCategories.map((e) => e.categoryId),
      options: row.options as unknown as ProductOption[],
      variants: row.variants.map((v) => ({
        id: v.id,
        name: v.name,
        options: v.optionValues,
        imageId: v.imageId ?? undefined,
        sku: v.sku ?? undefined,
        price: v.price.toNumber(),
        compareAtPrice: toNumber(v.compareAtPrice),
        stock: v.stock,
      })),
      photos: row.images.map((i) => ({ image: this.media.toAsset(i.media), alt: i.alt })),
      highlights: row.highlights.map((h) => ({ label: h.label, value: h.value })),
      attributes: row.attributes as unknown as ProductAttributes,
      faqs: row.faqs as unknown as ProductFaq[],
      story: row.story as unknown as ProductStoryBlock[],
      ...(row.bulkPricing && { bulkPricing: row.bulkPricing as unknown as BulkPricing }),
      bundleItems: row.bundleItems.map((b) => ({
        productId: b.productId,
        productName: b.product.name,
        status: b.product.status,
        thumbnail: b.product.images[0] ? this.media.urlsFor(b.product.images[0].media.variants) : undefined,
        variants: b.product.variants.map((v) => ({ id: v.id, name: v.name, price: v.price.toNumber() })),
        variantId: b.variantId,
        quantity: b.quantity,
      })),
      companions: row.companions.map((c) => ({
        productId: c.companionId,
        productName: c.companion.name,
        status: c.companion.status,
        thumbnail: c.companion.images[0] ? this.media.urlsFor(c.companion.images[0].media.variants) : undefined,
        variants: c.companion.variants.map((v) => ({ id: v.id, name: v.name, price: v.price.toNumber() })),
        variantId: c.variantId,
        quantity: 1,
      })),
      inBundles: [...new Map(row.inBundles.map((b) => [b.bundle.id, { id: b.bundle.id, name: b.bundle.name }])).values()],
      tags: row.tags,
      isFeatured: row.isFeatured,
      sizeGuideId: row.sizeGuideId ?? undefined,
      hasOrders: row._count.orderItems > 0,
      searchTitle: row.searchTitle,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

const assertSellable = (photos: number, variants: number) => {
  if (!photos) throw new BadRequestException('Add at least one photo before putting the product on the store');
  if (!variants) throw new BadRequestException('Add a price before putting the product on the store');
};

const scalars = (dto: SaveProductDto, attributes: ProductAttributes, options: ProductOption[], bulkPricing: BulkPricing | null) => ({
  name: dto.name,
  type: dto.type,
  tagline: dto.tagline,
  attributes: attributes as Prisma.InputJsonValue,
  faqs: dto.faqs.map((f) => ({ question: f.question, answer: f.answer })) as unknown as Prisma.InputJsonValue,
  story: (dto.story ?? []).map((b) => ({ heading: b.heading, text: b.text })) as unknown as Prisma.InputJsonValue,
  description: dto.description,
  status: dto.status,
  badge: dto.badge,
  categoryId: dto.categoryId,
  options: options as unknown as Prisma.InputJsonValue,
  tags: dto.tags,
  isFeatured: dto.isFeatured,
  sizeGuideId: dto.sizeGuideId ?? null,
  searchTitle: dto.searchTitle,
  bulkPricing: bulkPricing ? (bulkPricing as unknown as Prisma.InputJsonValue) : Prisma.DbNull,
});

const variantData = (v: SaveProductDto['variants'][number] & { name: string }, sortOrder: number) => ({
  name: v.name,
  optionValues: v.options,
  imageId: v.imageId ?? null,
  sku: v.sku || null,
  price: v.price,
  compareAtPrice: v.compareAtPrice ?? null,
  stock: v.stock,
  sortOrder,
});

const bundleData = (b: SaveProductDto['bundleItems'][number]) => ({
  productId: b.productId,
  variantId: b.variantId,
  quantity: b.quantity,
});
