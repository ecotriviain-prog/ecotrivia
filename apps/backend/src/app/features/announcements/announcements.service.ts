import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AdminAnnouncement, Announcement, AnnouncementStatus } from '@ecotrivia/shared-utility';
import type { Announcement as AnnouncementRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CreateAnnouncementDto, UpdateAnnouncementDto } from './dto/announcement.dto';

/**
 * Storefront reads `semantic.active_announcements` (only what is live right now).
 * Admin reads and writes `ingestdb.announcements`.
 */
@Injectable()
export class AnnouncementsService {
  constructor(private readonly prisma: PrismaService) {}

  // ── storefront ──

  async listActive(): Promise<Announcement[]> {
    const rows = await this.prisma.activeAnnouncement.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
    return rows.map((r) => ({
      id: r.id,
      message: r.message,
      emoji: r.emoji ?? undefined,
      linkUrl: r.linkUrl ?? undefined,
    }));
  }

  // ── admin ──

  async listAll(): Promise<AdminAnnouncement[]> {
    const rows = await this.prisma.announcement.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
    return rows.map(toAdmin);
  }

  async create(dto: CreateAnnouncementDto): Promise<AdminAnnouncement> {
    assertWindow(dto.startsAt, dto.endsAt);
    const last = await this.prisma.announcement.aggregate({ _max: { sortOrder: true } });
    const row = await this.prisma.announcement.create({
      data: { ...toData(dto), message: dto.message, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
    return toAdmin(row);
  }

  async update(id: string, dto: UpdateAnnouncementDto): Promise<AdminAnnouncement> {
    const current = await this.findRow(id);
    assertWindow(
      dto.startsAt !== undefined ? dto.startsAt : current.startsAt?.toISOString(),
      dto.endsAt !== undefined ? dto.endsAt : current.endsAt?.toISOString(),
    );
    const row = await this.prisma.announcement.update({ where: { id }, data: toData(dto) });
    return toAdmin(row);
  }

  async remove(id: string): Promise<void> {
    await this.findRow(id);
    await this.prisma.announcement.delete({ where: { id } });
  }

  /** Sets sort_order to each id's position. `ids` must list every announcement exactly once. */
  async reorder(ids: string[]): Promise<AdminAnnouncement[]> {
    const existing = await this.prisma.announcement.findMany({ select: { id: true } });
    const known = new Set(existing.map((r) => r.id));
    if (ids.length !== known.size || ids.some((id) => !known.has(id))) {
      throw new BadRequestException('ids must list every announcement exactly once');
    }
    await this.prisma.$transaction(
      ids.map((id, sortOrder) => this.prisma.announcement.update({ where: { id }, data: { sortOrder } })),
    );
    return this.listAll();
  }

  private async findRow(id: string): Promise<AnnouncementRow> {
    const row = isUuid(id) ? await this.prisma.announcement.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Announcement not found');
    return row;
  }
}

/** Maps a DTO to column values; `undefined` = leave unchanged, `null` = clear. */
const toData = (dto: UpdateAnnouncementDto) => ({
  message: dto.message,
  emoji: dto.emoji,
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

const statusOf = (row: AnnouncementRow, now = new Date()): AnnouncementStatus => {
  if (!row.isActive) return 'OFF';
  if (row.startsAt && row.startsAt > now) return 'SCHEDULED';
  if (row.endsAt && row.endsAt <= now) return 'EXPIRED';
  return 'LIVE';
};

const toAdmin = (row: AnnouncementRow): AdminAnnouncement => ({
  id: row.id,
  message: row.message,
  emoji: row.emoji ?? undefined,
  linkUrl: row.linkUrl ?? undefined,
  sortOrder: row.sortOrder,
  isActive: row.isActive,
  startsAt: row.startsAt?.toISOString(),
  endsAt: row.endsAt?.toISOString(),
  status: statusOf(row),
  createdAt: row.createdAt.toISOString(),
  updatedAt: row.updatedAt.toISOString(),
});
