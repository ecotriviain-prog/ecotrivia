import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AdminHeroSlide, HeroSlide, HeroSlideStatus, MediaKind } from '@ecotrivia/shared-utility';
import type { HeroSlide as SlideRow, MediaAsset as MediaRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { MediaService } from '../media/media.service';
import { CreateHeroSlideDto, UpdateHeroSlideDto } from './dto/hero-slide.dto';

type SlideWithImages = SlideRow & { desktopImage: MediaRow; mobileImage: MediaRow };
const withImages = { desktopImage: true, mobileImage: true } as const;

/**
 * Home-page banner carousel. The storefront reads `semantic.live_hero_slides`;
 * the admin edits `ingestdb.hero_slides`. Images live in B2 via MediaService.
 */
@Injectable()
export class HeroSlidesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  // ── storefront ──

  async listLive(): Promise<HeroSlide[]> {
    const rows = await this.prisma.liveHeroSlide.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    return rows.map((r) => ({
      id: r.id,
      altText: r.altText,
      linkUrl: r.linkUrl ?? undefined,
      desktop: this.media.urlsFor(r.desktopVariants),
      mobile: this.media.urlsFor(r.mobileVariants),
    }));
  }

  // ── admin ──

  async listAll(): Promise<AdminHeroSlide[]> {
    const rows = await this.prisma.heroSlide.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: withImages,
    });
    return rows.map((r) => this.toAdmin(r));
  }

  async create(dto: CreateHeroSlideDto): Promise<AdminHeroSlide> {
    assertWindow(dto.startsAt, dto.endsAt);
    await this.assertImage(dto.desktopImageId, 'hero-desktop');
    await this.assertImage(dto.mobileImageId, 'hero-mobile');
    const last = await this.prisma.heroSlide.aggregate({ _max: { sortOrder: true } });
    const row = await this.prisma.heroSlide.create({
      data: {
        ...toData(dto),
        altText: dto.altText,
        desktopImageId: dto.desktopImageId,
        mobileImageId: dto.mobileImageId,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
      include: withImages,
    });
    return this.toAdmin(row);
  }

  async update(id: string, dto: UpdateHeroSlideDto): Promise<AdminHeroSlide> {
    const current = await this.findRow(id);
    assertWindow(
      dto.startsAt !== undefined ? dto.startsAt : current.startsAt?.toISOString(),
      dto.endsAt !== undefined ? dto.endsAt : current.endsAt?.toISOString(),
    );
    if (dto.desktopImageId) await this.assertImage(dto.desktopImageId, 'hero-desktop');
    if (dto.mobileImageId) await this.assertImage(dto.mobileImageId, 'hero-mobile');
    const row = await this.prisma.heroSlide.update({
      where: { id },
      data: { ...toData(dto), desktopImageId: dto.desktopImageId, mobileImageId: dto.mobileImageId },
      include: withImages,
    });
    // A replaced image is no longer used anywhere: remove its files.
    if (dto.desktopImageId && dto.desktopImageId !== current.desktopImageId) await this.media.removeIfUnused(current.desktopImageId);
    if (dto.mobileImageId && dto.mobileImageId !== current.mobileImageId) await this.media.removeIfUnused(current.mobileImageId);
    return this.toAdmin(row);
  }

  async remove(id: string): Promise<void> {
    const row = await this.findRow(id);
    await this.prisma.heroSlide.delete({ where: { id } });
    await this.media.removeIfUnused(row.desktopImageId);
    await this.media.removeIfUnused(row.mobileImageId);
  }

  /** Sets sort_order to each id's position. `ids` must list every slide exactly once. */
  async reorder(ids: string[]): Promise<AdminHeroSlide[]> {
    const existing = await this.prisma.heroSlide.findMany({ select: { id: true } });
    const known = new Set(existing.map((r) => r.id));
    if (ids.length !== known.size || ids.some((i) => !known.has(i))) {
      throw new BadRequestException('ids must list every slide exactly once');
    }
    await this.prisma.$transaction(
      ids.map((id, sortOrder) => this.prisma.heroSlide.update({ where: { id }, data: { sortOrder } })),
    );
    return this.listAll();
  }

  private async findRow(id: string): Promise<SlideRow> {
    const row = isUuid(id) ? await this.prisma.heroSlide.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Slide not found');
    return row;
  }

  /** The image must exist and be the right kind (a mobile banner can't go in the desktop slot). */
  private async assertImage(id: string, kind: MediaKind) {
    const row = await this.prisma.mediaAsset.findUnique({ where: { id }, select: { kind: true } });
    if (!row) throw new BadRequestException('That image was not found. Upload it again.');
    if (row.kind !== kind) {
      throw new BadRequestException(`Wrong image for this slot: expected a ${kind === 'hero-desktop' ? 'desktop' : 'mobile'} banner`);
    }
  }

  private toAdmin(row: SlideWithImages): AdminHeroSlide {
    return {
      id: row.id,
      altText: row.altText,
      linkUrl: row.linkUrl ?? undefined,
      desktopImage: this.media.toAsset(row.desktopImage),
      mobileImage: this.media.toAsset(row.mobileImage),
      isActive: row.isActive,
      startsAt: row.startsAt?.toISOString(),
      endsAt: row.endsAt?.toISOString(),
      sortOrder: row.sortOrder,
      status: statusOf(row),
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}

/** Maps a DTO to column values; `undefined` = leave unchanged, `null` = clear. */
const toData = (dto: UpdateHeroSlideDto) => ({
  altText: dto.altText,
  linkUrl: dto.linkUrl,
  isActive: dto.isActive,
  startsAt: dto.startsAt === undefined ? undefined : dto.startsAt && new Date(dto.startsAt),
  endsAt: dto.endsAt === undefined ? undefined : dto.endsAt && new Date(dto.endsAt),
});

const assertWindow = (startsAt?: string | null, endsAt?: string | null) => {
  if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
    throw new BadRequestException('End time must be after start time');
  }
};

const statusOf = (row: SlideRow, now = new Date()): HeroSlideStatus => {
  if (!row.isActive) return 'OFF';
  if (row.startsAt && row.startsAt > now) return 'SCHEDULED';
  if (row.endsAt && row.endsAt <= now) return 'EXPIRED';
  return 'LIVE';
};
