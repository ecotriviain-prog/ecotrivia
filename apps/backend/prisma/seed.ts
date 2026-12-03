/**
 * Seeds the catalog from ./catalog.ts (category tree, sample products, announcements, header menu) into `ingestdb`.
 * Admins are not seeded: they sign in at /admin/login with a one-time email code (ADMIN_EMAILS).
 * Insert-only: existing rows (matched by slug / email) are left untouched, so re-running
 * never overwrites live stock, prices or passwords.
 *
 *   yarn workspace @ecotrivia/backend db:seed
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { ANNOUNCEMENTS, CATEGORY_TREE, MENU, PRODUCTS, SeedCategory, SeedMenu } from './catalog';

const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set (apps/backend/.env)');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

/** Flattens the tree, parents before children. */
const flatCategories = (nodes: SeedCategory[], parent: string | null = null): (SeedCategory & { parent: string | null; sortOrder: number })[] =>
  nodes.flatMap((c, sortOrder) => [{ ...c, parent, sortOrder }, ...flatCategories(c.children ?? [], c.slug)]);

async function main() {
  const categories = flatCategories(CATEGORY_TREE);
  const categoryIds = new Map<string, string>();
  for (const { slug, name, icon, description, parent, sortOrder } of categories) {
    const row = await prisma.category.upsert({
      where: { slug },
      create: { slug, name, icon, description, sortOrder, parentId: parent ? categoryIds.get(parent) : null },
      update: {},
    });
    categoryIds.set(slug, row.id);
  }

  for (const { n, category, ...p } of PRODUCTS) {
    const data = {
      ...p,
      categoryId: categoryIds.get(category)!,
      description: `${p.name} — built for everyday gardening and made to last season after season.`,
      stock: p.stock ?? 50,
      rating: p.rating ?? 4.5,
      reviewCount: p.reviewCount ?? 24,
      tags: p.tags ?? [],
      isFeatured: p.isFeatured ?? false,
    };
    await prisma.product.upsert({
      where: { slug: p.slug },
      create: { ...data, createdAt: new Date(Date.UTC(2026, 0, n)) },
      update: {},
    });
  }


  // Announcements: only when there are none, so admin edits are never overwritten.
  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({
      data: ANNOUNCEMENTS.map((a, sortOrder) => ({ ...a, sortOrder })),
    });
  }

  // Header menu: only when empty, so admin edits are never overwritten.
  if ((await prisma.menuItem.count()) === 0) await seedMenu();

  console.log(`🌱 Seeded ${categories.length} categories, ${PRODUCTS.length} products, announcements, menu`);
}

async function seedMenu(items: SeedMenu[] = MENU) {
  const categories = await prisma.category.findMany({ select: { id: true, slug: true } });
  const idOf = new Map(categories.map((c) => [c.slug, c.id]));
  const add = async (items: SeedMenu[], parentId: string | null) => {
    for (const [sortOrder, item] of items.entries()) {
      const row = await prisma.menuItem.create({
        data: {
          label: item.label,
          emoji: item.emoji ?? null,
          isHighlighted: item.highlight ?? false,
          categoryId: item.category ? (idOf.get(item.category) ?? null) : null,
          url: item.url ?? null,
          isActive: item.active ?? true,
          parentId,
          sortOrder,
        },
      });
      if (item.children) await add(item.children, row.id);
    }
  };
  await add(items, null);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
