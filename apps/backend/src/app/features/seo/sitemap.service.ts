import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { categoryPath, FIXED_PAGE_META, guidePath, GUIDES_PATH, productPath } from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { GuidesService } from '../guides/guides.service';
import { ProductsService } from '../products/products.service';
import { esc } from './render-html';

/** One address in the sitemap. */
export interface SitemapEntry {
  /** Site path, e.g. /products/snake-plant. */
  path: string;
  lastmod?: Date;
  /** Full photo addresses (Google Images). */
  images?: string[];
}

/** Rebuilt at most this often: products change a few times a day, crawlers ask a few times a day. */
const CACHE_MS = 15 * 60_000;
/** Google's limit for one sitemap file. The store is far below it; past it, split into an index. */
const MAX_URLS = 50_000;

const day = (d: Date) => d.toISOString().slice(0, 10);

/** The sitemap XML for these entries, with absolute addresses on `origin` (e.g. https://ecotrivia.in). */
export function sitemapXml(origin: string, entries: SitemapEntry[]): string {
  const urls = entries.slice(0, MAX_URLS).map((e) =>
    [
      '<url>',
      `<loc>${esc(origin + e.path)}</loc>`,
      e.lastmod ? `<lastmod>${day(e.lastmod)}</lastmod>` : '',
      ...(e.images ?? []).map((src) => `<image:image><image:loc>${esc(src)}</image:loc></image:image>`),
      '</url>',
    ].join(''),
  );
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    urls.join('\n') +
    '\n</urlset>\n'
  );
}

/**
 * /sitemap.xml: every page search engines should know about. Built from the same visibility rules
 * as the store, so hidden products and empty or hidden categories never appear.
 */
@Injectable()
export class SitemapService {
  private cached?: { at: number; xml: string };

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
    private readonly categories: CategoriesService,
    private readonly guides: GuidesService,
  ) {}

  async xml(): Promise<string> {
    if (this.cached && Date.now() - this.cached.at < CACHE_MS) return this.cached.xml;
    const origin = (this.config.get<string>('frontendUrl') ?? '').replace(/\/+$/, '');
    const xml = sitemapXml(origin, await this.entries());
    this.cached = { at: Date.now(), xml };
    return xml;
  }

  async entries(): Promise<SitemapEntry[]> {
    const [products, categories, services, guides] = await Promise.all([
      this.products.sitemapEntries(),
      this.categories.findAll(),
      this.prisma.liveHomeSection.count({ where: { page: 'SERVICES' } }),
      this.guides.sitemapEntries(),
    ]);

    // A category changed when any product in it (or below it) last did.
    const parentOf = new Map(categories.map((c) => [c.id, c.parentId]));
    const latest = new Map<string, Date>();
    for (const p of products) {
      for (let id: string | undefined = p.categoryId; id; id = parentOf.get(id)) {
        const seen = latest.get(id);
        if (!seen || p.updatedAt > seen) latest.set(id, p.updatedAt);
      }
    }
    const newest = products.reduce<Date | undefined>((a, p) => (!a || p.updatedAt > a ? p.updatedAt : a), undefined);

    const fixed = Object.keys(FIXED_PAGE_META).filter((path) => path !== '/garden-services' || services > 0);
    return [
      { path: '/', lastmod: newest },
      { path: '/shop', lastmod: newest },
      ...categories
        .filter((c) => (c.productCount ?? 0) > 0)
        .map((c) => ({ path: categoryPath(c.slug), lastmod: latest.get(c.id) })),
      ...products.map((p) => ({
        path: productPath(p.slug),
        lastmod: p.updatedAt,
        images: p.photos.flatMap((photo) => (photo.variants.length ? [photo.variants[photo.variants.length - 1].url] : [])),
      })),
      // Guides: the list only once something is published (it's kept out of results while empty).
      ...(guides.length
        ? [
            { path: GUIDES_PATH, lastmod: guides.reduce((a, g) => (g.updatedAt > a ? g.updatedAt : a), guides[0].updatedAt) },
            ...guides.map((g) => ({ path: guidePath(g.slug), lastmod: g.updatedAt })),
          ]
        : []),
      ...fixed.map((path) => ({ path })),
    ];
  }
}
