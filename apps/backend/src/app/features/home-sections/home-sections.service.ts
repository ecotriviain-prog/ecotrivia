import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AdminHomeSection,
  cleanHomeSection,
  ComparisonCell,
  HomeSection,
  HomeSectionConfig,
  HomeSectionInput,
  HomeSectionItemFields,
  homeItemImageKind,
  homeSectionProblems,
  HomeSectionKind,
  HomeSectionPage,
  HomeSectionTone,
  MediaKind,
} from '@ecotrivia/shared-utility';
import { Prisma, type HomeSection as SectionRow, type HomeSectionItem as ItemRow, type MediaAsset as MediaRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MediaService } from '../media/media.service';

type ItemWithImages = ItemRow & { image: MediaRow | null; mobileImage: MediaRow | null };
type SectionWithItems = SectionRow & { items: ItemWithImages[] };
const WITH_ITEMS = { items: { orderBy: { position: 'asc' }, include: { image: true, mobileImage: true } } } as const;

/** The item's extras column: { city?, rating?, cells? }. */
interface Extra {
  city?: string;
  rating?: number;
  cells?: ComparisonCell[];
}

const str = (v: unknown) => (typeof v === 'string' ? v : undefined);

/**
 * Home-page sections below the hero. The store reads semantic.live_home_sections (+ items);
 * the admin edits ingestdb.home_sections. Item images are media assets, removed once unused.
 */
@Injectable()
export class HomeSectionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  // ── store ──

  async listLive(page: HomeSectionPage): Promise<HomeSection[]> {
    const sections = await this.prisma.liveHomeSection.findMany({ where: { page }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    const items = sections.length
      ? await this.prisma.liveHomeSectionItem.findMany({ where: { sectionId: { in: sections.map((s) => s.id) } }, orderBy: [{ position: 'asc' }, { id: 'asc' }] })
      : [];
    return sections.map((s) => ({
      id: s.id,
      kind: s.kind as HomeSectionKind,
      ...(s.title && { title: s.title }),
      ...(s.subtitle && { subtitle: s.subtitle }),
      tone: s.tone as HomeSectionTone,
      config: s.config as HomeSectionConfig,
      ...(s.categorySlug && { categorySlug: s.categorySlug }),
      items: items
        .filter((i) => i.sectionId === s.id)
        .map((i) => ({
          id: i.id,
          ...fields(i),
          ...(i.imageVariants ? { image: this.media.urlsFor(i.imageVariants) } : {}),
          ...(i.mobileImageVariants ? { mobileImage: this.media.urlsFor(i.mobileImageVariants) } : {}),
        })),
    }));
  }

  // ── admin ──

  async list(): Promise<AdminHomeSection[]> {
    const rows = await this.prisma.homeSection.findMany({ orderBy: [{ page: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'asc' }], include: WITH_ITEMS });
    return rows.map((r) => this.toAdmin(r));
  }

  async create(raw: HomeSectionInput): Promise<AdminHomeSection> {
    const input = await this.check(raw);
    const last = await this.prisma.homeSection.aggregate({ where: { page: input.page }, _max: { sortOrder: true } });
    const row = await this.prisma.homeSection.create({
      data: { ...sectionData(input), page: input.page, sortOrder: (last._max.sortOrder ?? -1) + 1, items: { create: input.items.map(itemData) } },
      include: WITH_ITEMS,
    });
    return this.toAdmin(row);
  }

  async update(id: string, raw: HomeSectionInput): Promise<AdminHomeSection> {
    const current = await this.find(id);
    const input = await this.check(raw);
    const row = await this.prisma.$transaction(async (tx) => {
      await tx.homeSectionItem.deleteMany({ where: { sectionId: id } });
      return tx.homeSection.update({
        where: { id },
        data: { ...sectionData(input), items: { create: input.items.map(itemData) } },
        include: WITH_ITEMS,
      });
    });
    await this.dropUnused(imageIds(current.items));
    return this.toAdmin(row);
  }

  async setActive(id: string, isActive: boolean): Promise<AdminHomeSection> {
    await this.find(id);
    return this.toAdmin(await this.prisma.homeSection.update({ where: { id }, data: { isActive }, include: WITH_ITEMS }));
  }

  async remove(id: string): Promise<void> {
    const current = await this.find(id);
    await this.prisma.homeSection.delete({ where: { id } });
    await this.dropUnused(imageIds(current.items));
  }

  /** Sets sort_order to each id's position. `ids` must list every section of the page exactly once. */
  async reorder(page: HomeSectionPage, ids: string[]): Promise<AdminHomeSection[]> {
    const known = new Set((await this.prisma.homeSection.findMany({ where: { page }, select: { id: true } })).map((r) => r.id));
    if (ids.length !== known.size || ids.some((i) => !known.has(i))) throw new BadRequestException('ids must list every section exactly once');
    await this.prisma.$transaction(ids.map((id, sortOrder) => this.prisma.homeSection.update({ where: { id }, data: { sortOrder } })));
    return this.list();
  }

  // ── checks ──

  /** Shapes, then the shared rules, then what needs the database (category, images). */
  private async check(raw: HomeSectionInput): Promise<HomeSectionInput> {
    const input = cleanHomeSection(shape(raw));
    const problems = homeSectionProblems(input);
    if (problems.length) throw new BadRequestException(problems.join('. '));

    const { categoryId } = input.config;
    if (categoryId && !(isUuid(categoryId) && (await this.prisma.category.count({ where: { id: categoryId } })))) {
      throw new BadRequestException('That category no longer exists. Choose another.');
    }
    const kind = homeItemImageKind(input.kind, input.config);
    await this.assertImages(input.items.map((i) => i.imageId).filter((x): x is string => !!x), kind);
    await this.assertImages(input.items.map((i) => i.mobileImageId).filter((x): x is string => !!x), 'hero-mobile');
    return input;
  }

  private async assertImages(ids: string[], kind: MediaKind | undefined) {
    if (!ids.length) return;
    if (!kind || ids.some((id) => !isUuid(id))) throw new BadRequestException('This kind of section has no pictures');
    const rows = await this.prisma.mediaAsset.findMany({ where: { id: { in: ids } }, select: { id: true, kind: true } });
    if (rows.length !== new Set(ids).size) throw new BadRequestException('A picture was not found. Upload it again.');
    if (rows.some((r) => r.kind !== kind)) throw new BadRequestException('A picture has the wrong shape for this spot. Upload it again here.');
  }

  private async find(id: string): Promise<SectionWithItems> {
    const row = isUuid(id) ? await this.prisma.homeSection.findUnique({ where: { id }, include: WITH_ITEMS }) : null;
    if (!row) throw new NotFoundException('Section not found');
    return row;
  }

  private async dropUnused(ids: string[]) {
    for (const id of new Set(ids)) await this.media.removeIfUnused(id);
  }

  private toAdmin(r: SectionWithItems): AdminHomeSection {
    return {
      id: r.id,
      kind: r.kind as HomeSectionKind,
      page: r.page as HomeSectionPage,
      ...(r.title && { title: r.title }),
      ...(r.subtitle && { subtitle: r.subtitle }),
      tone: r.tone as HomeSectionTone,
      config: r.config as HomeSectionConfig,
      items: r.items.map((i) => ({
        id: i.id,
        ...fields(i),
        ...(i.image && { image: this.media.toAsset(i.image) }),
        ...(i.mobileImage && { mobileImage: this.media.toAsset(i.mobileImage) }),
      })),
      isActive: r.isActive,
      sortOrder: r.sortOrder,
      updatedAt: r.updatedAt.toISOString(),
    };
  }
}

/** Refuses values of the wrong type, so the cleaner only ever sees strings, numbers and arrays. */
function shape(raw: HomeSectionInput): HomeSectionInput {
  const bad = (what: string) => new BadRequestException(`${what} has the wrong format`);
  const c = raw.config as Record<string, unknown>;
  for (const k of ['source', 'categoryId', 'layout', 'imageSide', 'buttonLabel', 'buttonUrl']) {
    if (c[k] != null && typeof c[k] !== 'string') throw bad(k);
  }
  if (c['limit'] != null && !Number.isFinite(c['limit'])) throw bad('limit');
  if (c['columns'] != null && (!Array.isArray(c['columns']) || c['columns'].some((x) => typeof x !== 'string'))) throw bad('columns');
  const items = raw.items.map((i, k) => {
    const o = i as Record<string, unknown>;
    for (const f of ['imageId', 'mobileImageId', 'title', 'text', 'linkUrl', 'linkLabel', 'city']) {
      if (o[f] != null && typeof o[f] !== 'string') throw bad(`Item ${k + 1} ${f}`);
    }
    if (o['rating'] != null && !Number.isFinite(o['rating'])) throw bad(`Item ${k + 1} rating`);
    if (o['cells'] != null) {
      const cells = o['cells'];
      if (!Array.isArray(cells) || cells.some((x) => !x || typeof x !== 'object' || typeof x.mark !== 'string' || (x.note != null && typeof x.note !== 'string'))) {
        throw bad(`Item ${k + 1} cells`);
      }
    }
    return i;
  });
  return { ...raw, items };
}

const sectionData = (s: HomeSectionInput) => ({
  kind: s.kind,
  title: s.title,
  subtitle: s.subtitle,
  tone: s.tone,
  isActive: s.isActive,
  config: s.config as Prisma.InputJsonObject,
});

const itemData = (i: HomeSectionInput['items'][number], position: number) => {
  const extra: Extra = {
    ...(i.city && { city: i.city }),
    ...(i.rating != null && { rating: i.rating }),
    ...(i.cells && { cells: i.cells }),
  };
  return {
    position,
    imageId: i.imageId ?? null,
    mobileImageId: i.mobileImageId ?? null,
    title: i.title ?? null,
    text: i.text ?? null,
    linkUrl: i.linkUrl ?? null,
    linkLabel: i.linkLabel ?? null,
    extra: extra as unknown as Prisma.InputJsonObject,
  };
};

/** Row → the item fields both the store and the admin get. */
function fields(i: { title: string | null; text: string | null; linkUrl: string | null; linkLabel: string | null; extra: unknown }): HomeSectionItemFields {
  const x = (i.extra ?? {}) as Extra;
  return {
    ...(i.title && { title: i.title }),
    ...(i.text && { text: i.text }),
    ...(i.linkUrl && { linkUrl: i.linkUrl }),
    ...(i.linkLabel && { linkLabel: i.linkLabel }),
    ...(str(x.city) && { city: x.city }),
    ...(typeof x.rating === 'number' && { rating: x.rating }),
    ...(Array.isArray(x.cells) && { cells: x.cells }),
  };
}

const imageIds = (items: ItemRow[]) => items.flatMap((i) => [i.imageId, i.mobileImageId]).filter((x): x is string => !!x);
