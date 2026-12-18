import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminCategory,
  Category,
  CategoryContent,
  CATEGORY_MAX_DEPTH,
  effectiveProductType,
  PRODUCT_TYPE_SPECS,
  ProductFaq,
  ProductType,
  slugify,
} from '@ecotrivia/shared-utility';
import { Prisma, type CategorySummary } from '../../../generated/prisma/client';
import { MediaService } from '../media/media.service';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

/** Stored questions, keeping only well-formed { question, answer } pairs. */
const asFaqs = (value: unknown): ProductFaq[] =>
  Array.isArray(value)
    ? value
        .filter((f): f is ProductFaq => typeof f?.question === 'string' && typeof f?.answer === 'string')
        .map(({ question, answer }) => ({ question, answer }))
    : [];

/**
 * Store reads come from `semantic.category_summary` (visible categories only, counts
 * include every level below). Admin reads and all writes use `ingestdb.categories`.
 * Categories nest CATEGORY_MAX_DEPTH levels: category → subcategory → sub-subcategory.
 */
@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  // ── Store ────────────────────────────────────────────────────────────────

  async findAll(): Promise<Category[]> {
    const rows = await this.prisma.categorySummary.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
    // Categories side by side (same parent) shouldn't show the same product photo, e.g. Plants and
    // Gifting both listing the same palm: each takes the first candidate its earlier siblings haven't.
    const taken = new Map<string, Set<string>>();
    return rows.map((r) => {
      const siblings = taken.get(r.parentId ?? '') ?? new Set<string>();
      taken.set(r.parentId ?? '', siblings);
      const choices = r.imageId ? [] : ((r.photoChoices ?? []) as unknown as StoredPhoto[]);
      const photo = r.imageId
        ? (r.imageVariants as unknown as StoredPhoto | null)
        : (choices.find((c) => !siblings.has(photoKey(c))) ?? choices[0] ?? null);
      if (photo) siblings.add(photoKey(photo));
      return this.toCategory(r, photo);
    });
  }

  async findBySlug(slug: string): Promise<Category> {
    const row = await this.prisma.categorySummary.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException(`Category "${slug}" not found`);
    return this.toCategory(row, row.imageVariants as unknown as StoredPhoto | null);
  }

  /** About text and questions for a visible category's page (404 when hidden or unknown). */
  async content(slug: string): Promise<CategoryContent> {
    const row = await this.prisma.categoryContent.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException(`Category "${slug}" not found`);
    return { slug: row.slug, name: row.name, about: row.about, faqs: asFaqs(row.faqs), searchPhrase: row.searchPhrase };
  }

  /**
   * Each visible category's search words for its products' titles: its own phrase, else the nearest
   * one up its trail ("" when none has one). Keyed by category id.
   */
  async searchPhrases(): Promise<Map<string, string>> {
    const rows = await this.prisma.categoryContent.findMany({ select: { id: true, parentId: true, searchPhrase: true } });
    const byId = new Map(rows.map((r) => [r.id, r]));
    const out = new Map<string, string>();
    for (const r of rows) {
      let phrase = '';
      for (let c: typeof r | undefined = r, depth = 0; c && !phrase && depth < CATEGORY_MAX_DEPTH; c = c.parentId ? byId.get(c.parentId) : undefined, depth++) {
        phrase = c.searchPhrase.trim();
      }
      out.set(r.id, phrase);
    }
    return out;
  }

  /** The category plus every visible category below it: what "shop this category" should list. */
  async idsForShop(slug: string): Promise<string[]> {
    const category = await this.findBySlug(slug);
    const all = await this.prisma.categorySummary.findMany({ select: { id: true, parentId: true } });
    const ids = [category.id];
    for (let i = 0; i < ids.length; i++) {
      for (const c of all) if (c.parentId === ids[i]) ids.push(c.id);
    }
    return ids;
  }

  /** Every category the store shows (switched on, with all of its parents on). */
  async visibleIds(): Promise<string[]> {
    const rows = await this.prisma.categorySummary.findMany({ select: { id: true } });
    return rows.map((r) => r.id);
  }

  /** Root first, ending with the category itself; [] when it (or a parent) is hidden. */
  async trail(id: string): Promise<{ slug: string; name: string }[]> {
    const all = await this.prisma.categorySummary.findMany({ select: { id: true, slug: true, name: true, parentId: true } });
    const byId = new Map(all.map((c) => [c.id, c]));
    const out: { slug: string; name: string }[] = [];
    for (let c = byId.get(id); c && out.length < CATEGORY_MAX_DEPTH; c = c.parentId ? byId.get(c.parentId) : undefined) {
      out.unshift({ slug: c.slug, name: c.name });
    }
    return out;
  }

  // ── Admin ────────────────────────────────────────────────────────────────

  async listAll(): Promise<AdminCategory[]> {
    const rows = await this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: true, children: true } }, image: true },
    });
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      icon: r.icon,
      parentId: r.parentId,
      isActive: r.isActive,
      sortOrder: r.sortOrder,
      productCount: r._count.products,
      childCount: r._count.children,
      productType: r.productType,
      image: r.image ? this.media.toAsset(r.image) : null,
      about: r.about,
      faqs: asFaqs(r.faqs),
      searchPhrase: r.searchPhrase,
    }));
  }

  async create(dto: CreateCategoryDto): Promise<AdminCategory> {
    const parentId = dto.parentId ?? null;
    await this.assertValidParent(null, parentId);
    const slug = dto.slug || slugify(dto.name);
    await this.assertSlugFree(slug);
    if (dto.imageId) await this.assertImage(dto.imageId);
    const last = await this.prisma.category.aggregate({ where: { parentId }, _max: { sortOrder: true } });
    const row = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        icon: dto.icon,
        parentId,
        isActive: dto.isActive ?? true,
        productType: dto.productType ?? null,
        imageId: dto.imageId ?? null,
        about: dto.about ?? '',
        searchPhrase: dto.searchPhrase ?? '',
        faqs: (dto.faqs ?? []) as unknown as Prisma.InputJsonValue,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
    return this.adminById(row.id);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<AdminCategory> {
    const row = await this.findRow(id);
    if (dto.parentId !== undefined) await this.assertValidParent(id, dto.parentId ?? null);
    if (dto.slug && dto.slug !== row.slug) await this.assertSlugFree(dto.slug);
    if (dto.imageId) await this.assertImage(dto.imageId);
    const moving = dto.parentId !== undefined && (dto.parentId ?? null) !== row.parentId;
    if (moving || (dto.productType !== undefined && (dto.productType ?? null) !== row.productType)) {
      await this.assertTypesStillFit(id, {
        parentId: dto.parentId === undefined ? row.parentId : (dto.parentId ?? null),
        productType: dto.productType === undefined ? row.productType : (dto.productType ?? null),
      });
    }
    let sortOrder: number | undefined;
    if (moving) {
      const last = await this.prisma.category.aggregate({ where: { parentId: dto.parentId ?? null }, _max: { sortOrder: true } });
      sortOrder = (last._max.sortOrder ?? -1) + 1;
    }
    await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug || undefined,
        description: dto.description,
        icon: dto.icon,
        parentId: dto.parentId === undefined ? undefined : dto.parentId,
        isActive: dto.isActive,
        productType: dto.productType === undefined ? undefined : (dto.productType ?? null),
        imageId: dto.imageId === undefined ? undefined : dto.imageId,
        about: dto.about,
        searchPhrase: dto.searchPhrase,
        faqs: dto.faqs === undefined ? undefined : (dto.faqs as unknown as Prisma.InputJsonValue),
        sortOrder,
      },
    });
    // A replaced or removed photo is no longer used anywhere: remove its files.
    if (dto.imageId !== undefined && row.imageId && row.imageId !== dto.imageId) await this.media.removeIfUnused(row.imageId);
    return this.adminById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findRow(id);
    const [products, children] = await Promise.all([
      this.prisma.product.count({ where: { categoryId: id } }),
      this.prisma.category.count({ where: { parentId: id } }),
    ]);
    if (children) throw new ConflictException('Move or delete its subcategories first.');
    if (products) {
      throw new ConflictException(
        `${products} product${products === 1 ? ' is' : 's are'} in this category. Move them first, or hide the category instead.`,
      );
    }
    const { imageId } = await this.prisma.category.delete({ where: { id } });
    if (imageId) await this.media.removeIfUnused(imageId);
  }

  /** Re-orders the children of one parent (null = top level). `ids` must list all of them. */
  async reorder(parentId: string | null, ids: string[]): Promise<AdminCategory[]> {
    const siblings = await this.prisma.category.findMany({ where: { parentId }, select: { id: true } });
    const known = new Set(siblings.map((s) => s.id));
    if (ids.length !== known.size || ids.some((i) => !known.has(i))) {
      throw new BadRequestException('ids must list every category at that level exactly once');
    }
    await this.prisma.$transaction(
      ids.map((id, sortOrder) => this.prisma.category.update({ where: { id }, data: { sortOrder } })),
    );
    return this.listAll();
  }

  /** The product type a category gives its products (its own or its nearest parent's). */
  async productTypeOf(categoryId: string): Promise<ProductType | undefined> {
    const all = await this.prisma.category.findMany({ select: { id: true, parentId: true, productType: true } });
    return effectiveProductType(categoryId, all);
  }

  /**
   * Changing a category's type (or moving it) changes the type its products must have.
   * Refused while products below it are of another type, so no product ends up with the wrong details.
   */
  private async assertTypesStillFit(id: string, next: { parentId: string | null; productType: ProductType | null }) {
    const all = (await this.prisma.category.findMany({ select: { id: true, parentId: true, productType: true, name: true } }))
      .map((c) => (c.id === id ? { ...c, ...next } : c));
    const products = await this.prisma.product.findMany({ select: { categoryId: true, type: true } });
    const misfits = new Map<string, { name: string; type: ProductType; count: number }>();
    for (const p of products) {
      const want = effectiveProductType(p.categoryId, all);
      if (!want || want === p.type) continue;
      const c = all.find((x) => x.id === p.categoryId)!;
      const key = `${c.id}:${p.type}`;
      misfits.set(key, { name: c.name, type: p.type, count: (misfits.get(key)?.count ?? 0) + 1 });
    }
    if (misfits.size) {
      const [first] = misfits.values();
      const total = [...misfits.values()].reduce((n, m) => n + m.count, 0);
      throw new ConflictException(
        `${total} product${total === 1 ? '' : 's'} would get the wrong type (e.g. ${first.count} ${PRODUCT_TYPE_SPECS[first.type].label} ` +
          `product${first.count === 1 ? '' : 's'} in “${first.name}”). Move ${total === 1 ? 'it' : 'them'} to another category first.`,
      );
    }
  }

  private async adminById(id: string): Promise<AdminCategory> {
    const found = (await this.listAll()).find((c) => c.id === id);
    if (!found) throw new NotFoundException('Category not found');
    return found;
  }

  private async findRow(id: string) {
    const row = isUuid(id) ? await this.prisma.category.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Category not found');
    return row;
  }

  /** The photo must exist and be a square "tile" upload. */
  private async assertImage(id: string) {
    const row = isUuid(id) ? await this.prisma.mediaAsset.findUnique({ where: { id }, select: { kind: true } }) : null;
    if (!row) throw new BadRequestException('That photo was not found. Upload it again.');
    if (row.kind !== 'tile') throw new BadRequestException('Wrong kind of image: upload a square category photo');
  }

  private toCategory(row: CategorySummary, photo: StoredPhoto | null): Category {
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
      icon: row.icon,
      parentId: row.parentId ?? undefined,
      parentSlug: row.parentSlug ?? undefined,
      productCount: row.productCount,
      ...(photo?.length ? { image: this.media.urlsFor(photo) } : {}),
    };
  }

  private async assertSlugFree(slug: string) {
    if (await this.prisma.category.findUnique({ where: { slug } })) {
      throw new ConflictException(`The link name "${slug}" is already used by another category`);
    }
  }

  /**
   * The new parent must exist, must not be the category itself or anything below it,
   * and the category's whole branch must still fit within CATEGORY_MAX_DEPTH levels.
   */
  private async assertValidParent(id: string | null, parentId: string | null) {
    if (!parentId) return;
    if (parentId === id) throw new BadRequestException("A category can't be inside itself");
    const all = await this.prisma.category.findMany({ select: { id: true, parentId: true } });
    const parentOf = new Map(all.map((c) => [c.id, c.parentId]));
    if (!parentOf.has(parentId)) throw new BadRequestException('Parent category not found');

    // Levels from the top down to (and including) the new parent.
    let parentDepth = 0;
    for (let cur: string | null | undefined = parentId; cur; cur = parentOf.get(cur)) {
      if (cur === id) throw new BadRequestException("A category can't go inside one of its own subcategories");
      parentDepth += 1;
    }
    // Levels in the category's own branch (1 = no subcategories).
    const branchHeight = (node: string): number =>
      1 + Math.max(0, ...all.filter((c) => c.parentId === node).map((c) => branchHeight(c.id)));
    const height = id ? branchHeight(id) : 1;
    if (parentDepth + height > CATEGORY_MAX_DEPTH) {
      throw new BadRequestException(
        height > 1
          ? `That would put its subcategories deeper than ${CATEGORY_MAX_DEPTH} levels`
          : `Categories go ${CATEGORY_MAX_DEPTH} levels deep at most`,
      );
    }
  }
}

/** A photo's stored sizes as the view returns them: [{ width, height, key }], smallest first. */
type StoredPhoto = { width: number; height: number; key: string }[];
const photoKey = (photo: StoredPhoto) => photo[0]?.key ?? '';
