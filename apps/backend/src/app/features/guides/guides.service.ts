import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminGuide,
  Guide,
  GuideCard,
  guideReadMinutes,
  MediaVariant,
  slugify,
} from '@ecotrivia/shared-utility';
import { Prisma, type GuideSummary } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MediaService } from '../media/media.service';
import { ProductsService } from '../products/products.service';
import { GuideDto } from './guide.dto';

/** "More guides" under a guide. */
const MORE_GUIDES = 3;

const ADMIN_INCLUDE = {
  cover: true,
  products: {
    orderBy: { position: 'asc' },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          status: true,
          images: { orderBy: { position: 'asc' }, take: 1, select: { media: { select: { variants: true } } } },
        },
      },
    },
  },
} satisfies Prisma.GuideInclude;
type AdminRow = Prisma.GuideGetPayload<{ include: typeof ADMIN_INCLUDE }>;

/**
 * Plant care guides. The store reads published ones from `semantic.guide_summary`; the admin reads
 * and writes `ingestdb.guides` (+ `guide_products`, the recommended products in order).
 */
@Injectable()
export class GuidesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
    private readonly products: ProductsService,
  ) {}

  // ── Store ────────────────────────────────────────────────────────────────

  /** Published guides, newest first. */
  async list(): Promise<GuideCard[]> {
    const rows = await this.prisma.guideSummary.findMany({ orderBy: { publishedAt: 'desc' } });
    return this.cards(rows);
  }

  async findBySlug(slug: string): Promise<Guide> {
    const row = await this.prisma.guideSummary.findUnique({ where: { slug } });
    if (!row) throw new NotFoundException(`Guide "${slug}" not found`);
    const [products, others] = await Promise.all([
      this.products.cardsByIds(row.productIds),
      this.prisma.guideSummary.findMany({ where: { slug: { not: slug } }, orderBy: { publishedAt: 'desc' }, take: MORE_GUIDES }),
    ]);
    const [card] = this.toCards([row], products);
    return { ...card, body: row.body, products, more: await this.cards(others) };
  }

  /** Published guides for the sitemap. */
  async sitemapEntries(): Promise<{ slug: string; updatedAt: Date }[]> {
    return this.prisma.guideSummary.findMany({ select: { slug: true, updatedAt: true }, orderBy: { publishedAt: 'desc' } });
  }

  /** Cards, with the first on-sale recommended product's photo for guides without a cover. */
  private async cards(rows: GuideSummary[]): Promise<GuideCard[]> {
    const firstIds = rows.filter((r) => !r.coverVariants).flatMap((r) => r.productIds);
    const products = firstIds.length ? await this.products.cardsByIds([...new Set(firstIds)]) : [];
    return this.toCards(rows, products);
  }

  private toCards(rows: GuideSummary[], products: { id: string; photos: { variants: MediaVariant[] }[] }[]): GuideCard[] {
    const photoOf = new Map(products.map((p) => [p.id, p.photos[0]?.variants]));
    return rows.map((r) => {
      const cover = r.coverVariants
        ? this.media.urlsFor(r.coverVariants)
        : r.productIds.map((id) => photoOf.get(id)).find((v) => v?.length);
      return {
        slug: r.slug,
        title: r.title,
        summary: r.summary,
        ...(cover && { cover }),
        publishedAt: r.publishedAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
        ...(r.categorySlug && r.categoryName && { category: { slug: r.categorySlug, name: r.categoryName } }),
        readMinutes: guideReadMinutes(r.body),
      };
    });
  }

  // ── Admin ────────────────────────────────────────────────────────────────

  async listAll(): Promise<AdminGuide[]> {
    const rows = await this.prisma.guide.findMany({ orderBy: [{ isPublished: 'asc' }, { publishedAt: 'desc' }, { title: 'asc' }], include: ADMIN_INCLUDE });
    return rows.map((r) => this.toAdmin(r));
  }

  async create(dto: GuideDto): Promise<AdminGuide> {
    const slug = dto.slug || slugify(dto.title);
    await this.check(dto, slug, null);
    const row = await this.prisma.guide.create({
      data: {
        ...this.fields(dto, slug),
        publishedAt: dto.isPublished ? new Date() : null,
        products: { create: dto.productIds.map((productId, position) => ({ productId, position })) },
      },
    });
    return this.adminById(row.id);
  }

  async update(id: string, dto: GuideDto): Promise<AdminGuide> {
    const row = await this.find(id);
    const slug = dto.slug || row.slug;
    await this.check(dto, slug, id);
    await this.prisma.$transaction([
      this.prisma.guideProduct.deleteMany({ where: { guideId: id } }),
      this.prisma.guide.update({
        where: { id },
        data: {
          ...this.fields(dto, slug),
          // The first publish date stays, so unpublishing for an edit doesn't make an old guide "new".
          publishedAt: dto.isPublished && !row.publishedAt ? new Date() : undefined,
          products: { create: dto.productIds.map((productId, position) => ({ productId, position })) },
        },
      }),
    ]);
    // A replaced or removed cover is no longer used anywhere: remove its files.
    if (row.coverId && row.coverId !== dto.coverId) await this.media.removeIfUnused(row.coverId);
    return this.adminById(id);
  }

  async remove(id: string): Promise<void> {
    const row = await this.find(id);
    await this.prisma.guide.delete({ where: { id } });
    if (row.coverId) await this.media.removeIfUnused(row.coverId);
  }

  private fields(dto: GuideDto, slug: string) {
    return {
      slug,
      title: dto.title,
      summary: dto.summary,
      body: dto.body,
      coverId: dto.coverId,
      categoryId: dto.categoryId,
      isPublished: dto.isPublished,
    };
  }

  private async check(dto: GuideDto, slug: string, id: string | null) {
    if (!slug) throw new BadRequestException('Give the guide a link name');
    const taken = await this.prisma.guide.findUnique({ where: { slug }, select: { id: true } });
    if (taken && taken.id !== id) throw new ConflictException(`The link name "${slug}" is already used by another guide`);
    if (dto.coverId) {
      const cover = await this.prisma.mediaAsset.findUnique({ where: { id: dto.coverId }, select: { kind: true } });
      if (!cover) throw new BadRequestException('That picture was not found. Upload it again.');
      if (cover.kind !== 'promo') throw new BadRequestException('Wrong kind of picture: upload a 4 : 3 cover picture');
    }
    if (dto.categoryId && !(await this.prisma.category.count({ where: { id: dto.categoryId } }))) {
      throw new BadRequestException('That category no longer exists. Pick another.');
    }
    if (dto.productIds.length) {
      const found = await this.prisma.product.count({ where: { id: { in: dto.productIds } } });
      if (found !== dto.productIds.length) throw new BadRequestException('A recommended product no longer exists. Remove it and try again.');
    }
  }

  private async find(id: string) {
    const row = isUuid(id) ? await this.prisma.guide.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Guide not found');
    return row;
  }

  private async adminById(id: string): Promise<AdminGuide> {
    return this.toAdmin(await this.prisma.guide.findUniqueOrThrow({ where: { id }, include: ADMIN_INCLUDE }));
  }

  private toAdmin(r: AdminRow): AdminGuide {
    return {
      id: r.id,
      slug: r.slug,
      title: r.title,
      summary: r.summary,
      body: r.body,
      cover: r.cover ? this.media.toAsset(r.cover) : null,
      categoryId: r.categoryId,
      products: r.products.map(({ product: p }) => ({
        productId: p.id,
        name: p.name,
        status: p.status,
        thumbnail: p.images[0] ? this.media.urlsFor(p.images[0].media.variants) : [],
      })),
      isPublished: r.isPublished,
      publishedAt: r.publishedAt?.toISOString() ?? null,
      updatedAt: r.updatedAt.toISOString(),
    };
  }
}
