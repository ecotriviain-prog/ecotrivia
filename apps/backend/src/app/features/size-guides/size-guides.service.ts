import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AdminSizeGuide, cleanSizeGuide, SIZE_GUIDE_LIMITS, SizeGuide, sizeGuideProblems } from '@ecotrivia/shared-utility';
import { Prisma, type SizeGuide as SizeGuideRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { SizeGuideDto } from './size-guide.dto';

/** Shared size charts, picked on products. */
@Injectable()
export class SizeGuidesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<AdminSizeGuide[]> {
    const rows = await this.prisma.sizeGuide.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } });
    return rows.map((r) => ({ ...toGuide(r), productCount: r._count.products, updatedAt: r.updatedAt.toISOString() }));
  }

  async create(dto: SizeGuideDto): Promise<AdminSizeGuide> {
    const data = await this.check(dto, null);
    const row = await this.write(() => this.prisma.sizeGuide.create({ data }));
    return { ...toGuide(row), productCount: 0, updatedAt: row.updatedAt.toISOString() };
  }

  async update(id: string, dto: SizeGuideDto): Promise<AdminSizeGuide> {
    await this.find(id);
    const data = await this.check(dto, id);
    const row = await this.write(() =>
      this.prisma.sizeGuide.update({ where: { id }, data, include: { _count: { select: { products: true } } } }),
    );
    return { ...toGuide(row), productCount: row._count.products, updatedAt: row.updatedAt.toISOString() };
  }

  async remove(id: string): Promise<void> {
    await this.find(id);
    const used = await this.prisma.product.count({ where: { sizeGuideId: id } });
    if (used) {
      throw new ConflictException(`${used} product${used === 1 ? ' uses' : 's use'} this size guide. Pick another (or none) on ${used === 1 ? 'it' : 'them'} first.`);
    }
    await this.prisma.sizeGuide.delete({ where: { id } });
  }

  /** The chart a product shows, if any. */
  async forProduct(productId: string): Promise<SizeGuide | undefined> {
    const row = await this.prisma.product.findUnique({ where: { id: productId }, select: { sizeGuide: true } });
    return row?.sizeGuide ? toGuide(row.sizeGuide) : undefined;
  }

  /** Throws unless `id` is null or a real chart (used by the product form). */
  async assertExists(id: string | null | undefined) {
    if (!id) return;
    if (!isUuid(id) || !(await this.prisma.sizeGuide.count({ where: { id } }))) {
      throw new BadRequestException('That size guide no longer exists. Pick another.');
    }
  }

  private async check(dto: SizeGuideDto, id: string | null) {
    if (dto.rows.some((r) => r.some((c) => typeof c !== 'string'))) throw new BadRequestException('Rows: text cells only');
    const g = cleanSizeGuide(dto);
    const problems = sizeGuideProblems(g);
    if (problems.length) throw new BadRequestException(problems);
    const clash = await this.prisma.sizeGuide.findFirst({
      where: { name: { equals: g.name, mode: 'insensitive' }, ...(id && { id: { not: id } }) },
      select: { id: true },
    });
    if (clash) throw new ConflictException('Another size guide has this name');
    return { name: g.name, columns: g.columns, rows: g.rows as Prisma.InputJsonValue, note: g.note };
  }

  private async find(id: string) {
    const row = isUuid(id) ? await this.prisma.sizeGuide.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Size guide not found');
    return row;
  }

  private async write<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw new ConflictException('Another size guide has this name');
      throw err;
    }
  }
}

const toGuide = (r: SizeGuideRow): SizeGuide => ({
  id: r.id,
  name: r.name,
  columns: r.columns,
  rows: (r.rows as string[][]).slice(0, SIZE_GUIDE_LIMITS.rowsMax),
  note: r.note ?? undefined,
});
