/**
 * Seeds categories, sample products, announcements and the header menu into `ingestdb`.
 * Admins are not seeded: they sign in at /admin/login with a one-time email code (ADMIN_EMAILS).
 * Insert-only: existing rows (matched by slug / email) are left untouched, so re-running
 * never overwrites live stock, prices or passwords.
 *
 *   yarn workspace @ecotrivia/backend db:seed
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set (apps/backend/.env)');
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

const CATEGORIES = [
  { slug: 'planters-pots', name: 'Planters & Pots', icon: '🪴', description: 'Ceramic, terracotta and self-watering planters for every corner.' },
  { slug: 'garden-tools', name: 'Garden Tools', icon: '🧰', description: 'Trowels, pruners, rakes and everything to get your hands dirty.' },
  { slug: 'seeds-bulbs', name: 'Seeds & Bulbs', icon: '🌱', description: 'Vegetable, herb and flower seeds ready to sow.' },
  { slug: 'watering', name: 'Watering', icon: '🚿', description: 'Watering cans, hoses, sprinklers and drip kits.' },
  { slug: 'outdoor-decor', name: 'Outdoor Decor', icon: '🏡', description: 'Bird feeders, wind chimes, stepping stones and statues.' },
  { slug: 'garden-lighting', name: 'Garden Lighting', icon: '💡', description: 'Solar lights, string lights and lanterns.' },
  { slug: 'soil-fertilizers', name: 'Soil & Fertilizers', icon: '🪱', description: 'Potting mixes, compost and organic plant food.' },
];

interface SeedProduct {
  n: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  isFeatured?: boolean;
}

const PRODUCTS: SeedProduct[] = [
  { n: 1, name: 'Terracotta Classic Pot (8")', slug: 'terracotta-classic-pot-8', category: 'planters-pots', price: 349, isFeatured: true, rating: 4.7, reviewCount: 132, tags: ['terracotta', 'indoor', 'outdoor'] },
  { n: 2, name: 'Self-Watering Ceramic Planter', slug: 'self-watering-ceramic-planter', category: 'planters-pots', price: 899, compareAtPrice: 1199, isFeatured: true, rating: 4.6, tags: ['ceramic', 'indoor'] },
  { n: 3, name: 'Hanging Macramé Planter Set', slug: 'hanging-macrame-planter-set', category: 'planters-pots', price: 549, tags: ['hanging', 'decor'] },
  { n: 4, name: 'Stainless Steel Hand Trowel', slug: 'stainless-steel-hand-trowel', category: 'garden-tools', price: 299, isFeatured: true, rating: 4.8, reviewCount: 210, tags: ['hand-tool'] },
  { n: 5, name: 'Bypass Pruning Shears', slug: 'bypass-pruning-shears', category: 'garden-tools', price: 649, compareAtPrice: 799, rating: 4.7, tags: ['pruning'] },
  { n: 6, name: '5-Piece Garden Tool Kit', slug: '5-piece-garden-tool-kit', category: 'garden-tools', price: 1299, isFeatured: true, tags: ['kit', 'gift'] },
  { n: 7, name: 'Herb Garden Seed Pack (10 varieties)', slug: 'herb-garden-seed-pack', category: 'seeds-bulbs', price: 249, rating: 4.4, tags: ['herbs', 'organic'] },
  { n: 8, name: 'Heirloom Tomato Seeds', slug: 'heirloom-tomato-seeds', category: 'seeds-bulbs', price: 129, tags: ['vegetable'] },
  { n: 9, name: 'Galvanised Watering Can (5L)', slug: 'galvanised-watering-can-5l', category: 'watering', price: 749, isFeatured: true, rating: 4.6, tags: ['metal'] },
  { n: 10, name: 'Drip Irrigation Starter Kit', slug: 'drip-irrigation-starter-kit', category: 'watering', price: 1499, compareAtPrice: 1899, tags: ['irrigation'] },
  { n: 11, name: 'Wooden Bird Feeder', slug: 'wooden-bird-feeder', category: 'outdoor-decor', price: 599, tags: ['birds', 'wood'] },
  { n: 12, name: 'Bamboo Wind Chime', slug: 'bamboo-wind-chime', category: 'outdoor-decor', price: 399, tags: ['decor'] },
  { n: 13, name: 'Solar Pathway Lights (Pack of 6)', slug: 'solar-pathway-lights-6', category: 'garden-lighting', price: 1199, isFeatured: true, rating: 4.3, tags: ['solar'] },
  { n: 14, name: 'Warm White Fairy String Lights', slug: 'warm-white-fairy-string-lights', category: 'garden-lighting', price: 449, tags: ['string-lights'] },
  { n: 15, name: 'Organic Potting Mix (10kg)', slug: 'organic-potting-mix-10kg', category: 'soil-fertilizers', price: 399, rating: 4.5, tags: ['organic'] },
  { n: 16, name: 'Vermicompost (5kg)', slug: 'vermicompost-5kg', category: 'soil-fertilizers', price: 249, stock: 0, tags: ['organic', 'compost'] },
];

const ANNOUNCEMENTS = [
  { emoji: '🚚', message: 'Free shipping on orders above ₹999', linkUrl: '/shop' },
  { emoji: '🪴', message: 'Self-watering planters — now up to 25% off', linkUrl: '/shop?category=planters-pots' },
  { emoji: '🌱', message: 'New-season seeds & bulbs have landed', linkUrl: '/shop?category=seeds-bulbs' },
  { emoji: '💡', message: 'Light up your garden with solar pathway lights', linkUrl: '/shop?category=garden-lighting' },
];

async function main() {
  const categoryIds = new Map<string, string>();
  for (const [sortOrder, c] of CATEGORIES.entries()) {
    const row = await prisma.category.upsert({
      where: { slug: c.slug },
      create: { ...c, sortOrder },
      update: {},
    });
    categoryIds.set(c.slug, row.id);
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

  console.log(`🌱 Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} products, announcements, menu`);
}

type SeedMenu = {
  label: string;
  emoji?: string;
  highlight?: boolean;
  category?: string;
  url?: string;
  children?: SeedMenu[];
};

/** Default header menu: top items, dropdown columns, links. Edited later in /admin/menu. */
const MENU: SeedMenu[] = [
  { label: 'New arrivals', emoji: '✨', highlight: true, url: '/shop?sort=newest' },
  {
    label: 'Planters & Pots',
    category: 'planters-pots',
    children: [
      {
        label: 'By material',
        children: [
          { label: 'Terracotta', url: '/shop?category=planters-pots&search=terracotta' },
          { label: 'Ceramic', url: '/shop?category=planters-pots&search=ceramic' },
          { label: 'All planters & pots', category: 'planters-pots' },
        ],
      },
      {
        label: 'By place',
        children: [
          { label: 'Indoor', url: '/shop?search=indoor' },
          { label: 'Outdoor', url: '/shop?search=outdoor' },
        ],
      },
    ],
  },
  {
    label: 'Gardening',
    children: [
      {
        label: 'Tools & watering',
        children: [
          { label: 'Garden tools', category: 'garden-tools' },
          { label: 'Watering', category: 'watering' },
        ],
      },
      {
        label: 'Soil & plant food',
        children: [
          { label: 'Soil & fertilizers', category: 'soil-fertilizers' },
          { label: 'Organic', url: '/shop?search=organic' },
        ],
      },
    ],
  },
  { label: 'Seeds & Bulbs', category: 'seeds-bulbs' },
  {
    label: 'Decor & Lighting',
    children: [
      { label: 'Outdoor decor', category: 'outdoor-decor' },
      { label: 'Garden lighting', category: 'garden-lighting' },
    ],
  },
  { label: 'Shop all', url: '/shop' },
];

async function seedMenu() {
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
          parentId,
          sortOrder,
        },
      });
      if (item.children) await add(item.children, row.id);
    }
  };
  await add(MENU, null);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
