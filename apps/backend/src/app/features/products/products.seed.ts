import { Product } from '@e-garden/shared-utility';

const p = (
  id: number,
  name: string,
  slug: string,
  categoryId: string,
  price: number,
  extra: Partial<Product> = {},
): Product => ({
  id: `prod-${id}`,
  name,
  slug,
  categoryId,
  price,
  description: `${name} — built for everyday gardening and made to last season after season.`,
  stock: 50,
  rating: 4.5,
  reviewCount: 24,
  tags: [],
  isFeatured: false,
  createdAt: new Date(Date.UTC(2026, 0, id)).toISOString(),
  ...extra,
});

export const PRODUCT_SEED: Product[] = [
  p(1, 'Terracotta Classic Pot (8")', 'terracotta-classic-pot-8', 'cat-planters', 349, { isFeatured: true, rating: 4.7, reviewCount: 132, tags: ['terracotta', 'indoor', 'outdoor'] }),
  p(2, 'Self-Watering Ceramic Planter', 'self-watering-ceramic-planter', 'cat-planters', 899, { compareAtPrice: 1199, isFeatured: true, rating: 4.6, tags: ['ceramic', 'indoor'] }),
  p(3, 'Hanging Macramé Planter Set', 'hanging-macrame-planter-set', 'cat-planters', 549, { tags: ['hanging', 'decor'] }),
  p(4, 'Stainless Steel Hand Trowel', 'stainless-steel-hand-trowel', 'cat-tools', 299, { isFeatured: true, rating: 4.8, reviewCount: 210, tags: ['hand-tool'] }),
  p(5, 'Bypass Pruning Shears', 'bypass-pruning-shears', 'cat-tools', 649, { compareAtPrice: 799, rating: 4.7, tags: ['pruning'] }),
  p(6, '5-Piece Garden Tool Kit', '5-piece-garden-tool-kit', 'cat-tools', 1299, { isFeatured: true, tags: ['kit', 'gift'] }),
  p(7, 'Herb Garden Seed Pack (10 varieties)', 'herb-garden-seed-pack', 'cat-seeds', 249, { rating: 4.4, tags: ['herbs', 'organic'] }),
  p(8, 'Heirloom Tomato Seeds', 'heirloom-tomato-seeds', 'cat-seeds', 129, { tags: ['vegetable'] }),
  p(9, 'Galvanised Watering Can (5L)', 'galvanised-watering-can-5l', 'cat-watering', 749, { isFeatured: true, rating: 4.6, tags: ['metal'] }),
  p(10, 'Drip Irrigation Starter Kit', 'drip-irrigation-starter-kit', 'cat-watering', 1499, { compareAtPrice: 1899, tags: ['irrigation'] }),
  p(11, 'Wooden Bird Feeder', 'wooden-bird-feeder', 'cat-decor', 599, { tags: ['birds', 'wood'] }),
  p(12, 'Bamboo Wind Chime', 'bamboo-wind-chime', 'cat-decor', 399, { tags: ['decor'] }),
  p(13, 'Solar Pathway Lights (Pack of 6)', 'solar-pathway-lights-6', 'cat-lighting', 1199, { isFeatured: true, rating: 4.3, tags: ['solar'] }),
  p(14, 'Warm White Fairy String Lights', 'warm-white-fairy-string-lights', 'cat-lighting', 449, { tags: ['string-lights'] }),
  p(15, 'Organic Potting Mix (10kg)', 'organic-potting-mix-10kg', 'cat-soil', 399, { rating: 4.5, tags: ['organic'] }),
  p(16, 'Vermicompost (5kg)', 'vermicompost-5kg', 'cat-soil', 249, { stock: 0, tags: ['organic', 'compost'] }),
];
