import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AdminMenuItem, MENU_MAX_DEPTH, NavMenuNode } from '@ecotrivia/shared-utility';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { CreateMenuItemDto, UpdateMenuItemDto } from './dto/menu-item.dto';

/**
 * Header menu. The store reads `semantic.nav_menu` (active items, hrefs resolved);
 * the admin edits `ingestdb.menu_items`. Three levels at most: item → column → link.
 */
@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  /** The menu as a tree, ready for the header. */
  async tree(): Promise<NavMenuNode[]> {
    const rows = await this.prisma.navMenuItem.findMany({ orderBy: [{ depth: 'asc' }, { sortOrder: 'asc' }] });
    const nodes = new Map<string, NavMenuNode>();
    const roots: NavMenuNode[] = [];
    for (const r of rows) {
      const node: NavMenuNode = {
        id: r.id,
        label: r.label,
        href: r.href ?? undefined,
        emoji: r.emoji ?? undefined,
        isHighlighted: r.isHighlighted,
        children: [],
      };
      nodes.set(r.id, node);
      if (!r.parentId) roots.push(node);
      else nodes.get(r.parentId)?.children.push(node); // parent hidden → dropped
    }
    // An empty heading with nowhere to go is just noise.
    const prune = (list: NavMenuNode[]): NavMenuNode[] =>
      list
        .map((n) => ({ ...n, children: prune(n.children) }))
        .filter((n) => n.href || n.children.length);
    return prune(roots);
  }

  async listAll(): Promise<AdminMenuItem[]> {
    const rows = await this.prisma.menuItem.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: { category: { select: { name: true } } },
    });
    return rows.map((r) => ({
      id: r.id,
      parentId: r.parentId,
      label: r.label,
      categoryId: r.categoryId,
      categoryName: r.category?.name ?? null,
      url: r.url,
      emoji: r.emoji,
      isHighlighted: r.isHighlighted,
      isActive: r.isActive,
      sortOrder: r.sortOrder,
    }));
  }

  async create(dto: CreateMenuItemDto): Promise<AdminMenuItem[]> {
    const parentId = dto.parentId ?? null;
    await this.assertParentDepth(parentId);
    this.assertOneTarget(dto.categoryId, dto.url);
    const last = await this.prisma.menuItem.aggregate({ where: { parentId }, _max: { sortOrder: true } });
    await this.prisma.menuItem.create({
      data: {
        label: dto.label,
        parentId,
        categoryId: dto.categoryId ?? null,
        url: dto.url ?? null,
        emoji: dto.emoji ?? null,
        isHighlighted: dto.isHighlighted ?? false,
        isActive: dto.isActive ?? true,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
    return this.listAll();
  }

  async update(id: string, dto: UpdateMenuItemDto): Promise<AdminMenuItem[]> {
    const row = await this.findRow(id);
    // Choosing a category clears the URL and vice versa.
    let { categoryId, url } = dto;
    if (categoryId) url = null;
    else if (url) categoryId = null;
    this.assertOneTarget(categoryId === undefined ? row.categoryId : categoryId, url === undefined ? row.url : url);
    await this.prisma.menuItem.update({
      where: { id },
      data: {
        label: dto.label,
        categoryId,
        url,
        emoji: dto.emoji,
        isHighlighted: dto.isHighlighted,
        isActive: dto.isActive,
      },
    });
    return this.listAll();
  }

  /** Deletes the item and everything under it. */
  async remove(id: string): Promise<void> {
    await this.findRow(id);
    await this.prisma.menuItem.delete({ where: { id } });
  }

  async reorder(parentId: string | null, ids: string[]): Promise<AdminMenuItem[]> {
    const siblings = await this.prisma.menuItem.findMany({ where: { parentId }, select: { id: true } });
    const known = new Set(siblings.map((s) => s.id));
    if (ids.length !== known.size || ids.some((i) => !known.has(i))) {
      throw new BadRequestException('ids must list every menu item at that level exactly once');
    }
    await this.prisma.$transaction(
      ids.map((id, sortOrder) => this.prisma.menuItem.update({ where: { id }, data: { sortOrder } })),
    );
    return this.listAll();
  }

  private async findRow(id: string) {
    const row = isUuid(id) ? await this.prisma.menuItem.findUnique({ where: { id } }) : null;
    if (!row) throw new NotFoundException('Menu item not found');
    return row;
  }

  private assertOneTarget(categoryId?: string | null, url?: string | null) {
    if (categoryId && url) throw new BadRequestException('Link to a category or a URL, not both');
  }

  /** A new child must stay within MENU_MAX_DEPTH levels. */
  private async assertParentDepth(parentId: string | null) {
    let depth = 1;
    let cursor = parentId;
    while (cursor) {
      const parent = await this.prisma.menuItem.findUnique({ where: { id: cursor }, select: { parentId: true } });
      if (!parent) throw new BadRequestException('Parent menu item not found');
      depth += 1;
      cursor = parent.parentId;
    }
    if (depth > MENU_MAX_DEPTH) {
      throw new BadRequestException(`The menu goes ${MENU_MAX_DEPTH} levels deep at most`);
    }
  }
}
