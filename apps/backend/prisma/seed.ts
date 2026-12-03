/**
 * Seeds categories, sample products and the admin account into `ingestdb`.
 * Insert-only: existing rows (matched by slug / email) are left untouched, so re-running
 * never overwrites live stock, prices or passwords.
 *
 *   yarn workspace @ecotrivia/backend db:seed
 */
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';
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

  const email = (process.env.ADMIN_EMAIL ?? 'admin@ecotrivia.local').toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
  await prisma.user.upsert({
    where: { email },
    create: { email, name: 'Store Admin', role: 'ADMIN', passwordHash: await bcrypt.hash(password, 10) },
    update: {},
  });

  console.log(`🌱 Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} products, admin ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
