import { GuidesService } from './guides.service';

/** Categories: plants › indoor-plants › low-light; plants › outdoor; seeds. */
const CATEGORIES = [
  { id: 'c-plants', slug: 'plants', parentId: null },
  { id: 'c-indoor', slug: 'indoor-plants', parentId: 'c-plants' },
  { id: 'c-low', slug: 'low-light', parentId: 'c-indoor' },
  { id: 'c-out', slug: 'outdoor', parentId: 'c-plants' },
  { id: 'c-seeds', slug: 'seeds', parentId: null },
];

const guide = (slug: string, categorySlug: string | null, daysAgo: number, productIds: string[] = []) => ({
  slug,
  title: slug,
  summary: '',
  body: 'text',
  coverVariants: [{ width: 1, height: 1, key: 'k' }],
  categorySlug,
  categoryName: categorySlug,
  productIds,
  publishedAt: new Date(Date.UTC(2026, 11, 18 - daysAgo)),
  updatedAt: new Date(Date.UTC(2026, 11, 18 - daysAgo)),
});

// Newest first, as the service asks the view for them.
const GUIDES = [
  guide('general-plants', 'plants', 1),
  guide('outdoor-care', 'outdoor', 2),
  guide('snake-plant', 'low-light', 3, ['p-snake']),
  guide('indoor-watering', 'indoor-plants', 4),
  guide('seed-sowing', 'seeds', 5),
  guide('old-plants', 'plants', 9),
];

function service(product?: { id: string; categoryId: string }) {
  const prisma = {
    product: { findUnique: jest.fn().mockResolvedValue(product ?? null) },
    guideSummary: { findMany: jest.fn().mockResolvedValue(GUIDES) },
  };
  const categories = { findAll: jest.fn().mockResolvedValue(CATEGORIES) };
  const media = { urlsFor: (v: unknown) => v };
  const products = { cardsByIds: jest.fn().mockResolvedValue([]) };
  return new GuidesService(prisma as never, media as never, products as never, categories as never);
}

const slugs = (cards: { slug: string }[]) => cards.map((c) => c.slug);

describe('GuidesService.related', () => {
  it('puts guides recommending the product first, then its category, then the categories above', async () => {
    const s = service({ id: 'p-snake', categoryId: 'c-indoor' });
    expect(slugs(await s.related({ product: 'snake' }))).toEqual(['snake-plant', 'indoor-watering', 'general-plants']);
  });

  it('never offers guides from beside the product (another branch)', async () => {
    const s = service({ id: 'p-other', categoryId: 'c-low' });
    expect(slugs(await s.related({ product: 'other' }))).toEqual(['snake-plant', 'indoor-watering', 'general-plants']);
  });

  it('on a collection, ranks the category and everything inside it alike (newest first), then parents', async () => {
    expect(slugs(await service().related({ category: 'indoor-plants' }))).toEqual(['snake-plant', 'indoor-watering', 'general-plants']);
    expect(slugs(await service().related({ category: 'plants' }))).toEqual(['general-plants', 'outdoor-care', 'snake-plant']);
  });

  it('is empty for an unknown product or category, and for one no guide is about', async () => {
    expect(await service().related({ product: 'nope' })).toEqual([]);
    expect(await service().related({ category: 'nope' })).toEqual([]);
    expect(await service().related({})).toEqual([]);
    const pots = [...CATEGORIES, { id: 'c-pots', slug: 'pots', parentId: null }];
    const s = service();
    (s as unknown as { categories: { findAll: jest.Mock } }).categories.findAll.mockResolvedValue(pots);
    expect(await s.related({ category: 'pots' })).toEqual([]);
  });
});
