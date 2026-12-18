import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CategoryContent, categoryPath, COLLECTIONS_PATH, Guide, GuideCard, guideMeta, guidePath, GUIDES_PATH, guidesMeta, guideWordCount, COMING_SOON_ROBOTS, collectionHeading, collectionMeta, FIXED_PAGE_META, formatPrice,
  HOME_HEADING, HOME_META, isPrivatePage, MediaVariant, NOT_FOUND_META, privatePageMeta, Product, ProductDetail, productMeta, productPath,
} from '@ecotrivia/shared-utility';
import { PrismaService } from '../../database/prisma.service';
import { AnnouncementsService } from '../announcements/announcements.service';
import { HeroSlidesService } from '../hero-slides/hero-slides.service';
import { GuidesService } from '../guides/guides.service';
import { HomeSectionsService } from '../home-sections/home-sections.service';
import { CategoriesService } from '../categories/categories.service';
import { QueryProductsDto } from '../products/dto/query-products.dto';
import { MenuService } from '../menu/menu.service';
import { ProductsService } from '../products/products.service';
import { ReviewsService } from '../reviews/reviews.service';
import { SettingsService } from '../settings/settings.service';
import { esc, fillTemplate, ImagePreload, PageSnapshot, paragraphs, ShareInfo, SiteChrome, srcSetOf } from './render-html';
import { SHARE_SIZE, ShareImageService } from './share-image.service';
import { guideBodyHtml } from './guide-html';
import { articleJsonLd, breadcrumbJsonLd, Crumb, faqJsonLd, jsonLdText, productJsonLd } from './structured-data';

/** Products listed in a collection page's copy (one page of them; ?page= gives the next). */
const LIST_SIZE = 48;
/** Rendered pages are reused this long, so a crawl doesn't hit the database page by page. */
const CACHE_MS = 60_000;
const CACHE_MAX = 300;

/** The photo size closest above `width` (photos list their sizes smallest first). */
const sized = (variants: MediaVariant[], width: number) => variants.find((v) => v.width >= width) ?? variants[variants.length - 1];

const priceText = (p: Pick<Product, 'price' | 'maxPrice'>) =>
  p.maxPrice > p.price ? `From ${formatPrice(p.price)}` : formatPrice(p.price);

/**
 * How wide the app shows each image (its <img sizes>), so a preload picks the same file. Keep in step
 * with HeroCarousel, Gallery and ProductCard in the storefront.
 */
const SIZES = {
  heroPhone: '100vw',
  heroDesktop: '(max-width: 1920px) 100vw, 1920px',
  /** HeroCarousel's <source media> (breakpoints.sm = 600). */
  phone: '(max-width: 600px)',
  desktop: '(min-width: 601px)',
  productPage: '(max-width: 900px) 100vw, 600px',
  productCard: '(max-width: 600px) 50vw, (max-width: 900px) 33vw, 300px',
  /** GuidePage's cover and GuideCard's picture. */
  guideCover: '(max-width: 800px) 100vw, 760px',
  guideCard: '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 400px',
};
/** A collection's about text and questions, under its products (as CategoryAbout shows them). */
function aboutBlock(c: CategoryContent): string {
  return (
    (c.about ? `<h2>About ${esc(c.name)}</h2>${paragraphs(c.about)}` : '') +
    (c.faqs.length
      ? `<h2>${esc(c.name)}: common questions</h2>` + c.faqs.map((f) => `<h3>${esc(f.question)}</h3>${paragraphs(f.answer)}`).join('')
      : '')
  );
}

/** Guides as links with their summaries. */
function guideLinks(list: GuideCard[]): string {
  return `<ul>${list.map((g) => `<li><h3><a href="${esc(guidePath(g.slug))}">${esc(g.title)}</a></h3><p>${esc(g.summary)}</p></li>`).join('')}</ul>`;
}

/** A grid of product links with photo and price. */
function productList(products: Product[]): string {
  if (!products.length) return '<p>No products here right now.</p>';
  const items = products.map((p) => {
    const photo = p.photos[0];
    const img = photo?.variants.length ? sized(photo.variants, 320) : undefined;
    // Same srcset and sizes as the app's cards: the browser downloads each photo once for both.
    return (
      `<li><a href="${esc(productPath(p.slug))}">` +
      (img ? `<img src="${esc(img.url)}" srcset="${esc(srcSetOf(photo.variants))}" sizes="${SIZES.productCard}" alt="${esc(photo.alt || p.name)}" width="${img.width}" height="${img.height}" loading="lazy">` : '') +
      `<span>${esc(p.name)}</span><b>${esc(priceText(p))}</b>${p.inStock ? '' : ' <small>(out of stock)</small>'}</a></li>`
    );
  });
  return `<ul class="pr-grid">${items.join('')}</ul>`;
}

const crumbs = (trail: { slug: string; name: string }[]) =>
  `<nav class="pr-crumbs" aria-label="Breadcrumb"><a href="/">Home</a>›${trail
    .map((c) => ` <a href="${esc(categoryPath(c.slug))}">${esc(c.name)}</a>`)
    .join(' ›')}</nav>`;

/** Home, then each category of a trail (root first), as breadcrumb steps. */
const trailCrumbs = (trail: { slug: string; name: string }[]): Crumb[] => [
  { name: 'Home', path: '/' },
  ...trail.map((c) => ({ name: c.name, path: categoryPath(c.slug) })),
];

/** Product cards preloaded on a collection: the first row on a phone. */
const PRELOAD_CARDS = 2;

const photoPreload = (variants: MediaVariant[] | undefined, sizes: string): ImagePreload[] =>
  variants?.length ? [{ srcset: srcSetOf(variants), sizes }] : [];

interface CacheEntry { at: number; page: PageSnapshot; chrome: SiteChrome }

const notFound = (): PageSnapshot => ({
  status: 404,
  ...NOT_FOUND_META,
  main: '<h1>Page not found</h1><p>This page doesn\'t exist or has moved. <a href="/shop">Browse all products</a>.</p>',
});

/**
 * Builds each storefront page as real HTML: what search engines and link previews read.
 * Content mirrors what the store shows (same services, same visibility rules), never more.
 */
@Injectable()
export class SeoPagesService {
  private readonly cache = new Map<string, CacheEntry>();

  constructor(
    private readonly products: ProductsService,
    private readonly categories: CategoriesService,
    private readonly menu: MenuService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly settings: SettingsService,
    private readonly reviews: ReviewsService,
    private readonly shareImages: ShareImageService,
    private readonly announcements: AnnouncementsService,
    private readonly heroSlides: HeroSlidesService,
    private readonly homeSections: HomeSectionsService,
    private readonly guides: GuidesService,
  ) {}

  /** The page at this address (path and query) as full HTML, built from the template. */
  async render(address: string, template: string): Promise<{ status: number; html: string; location?: string }> {
    const url = new URL(address.startsWith('/') ? address : '/', 'http://store.local');
    const key = this.cacheKey(url);
    let entry = this.cache.get(key);
    if (!entry || Date.now() - entry.at > CACHE_MS) {
      const [page, chrome] = await Promise.all([this.snapshot(url), this.chrome()]);
      entry = { at: Date.now(), page, chrome };
      // Redirects keep every parameter, which the key leaves out: never reused.
      if (!page.location) this.remember(key, entry);
    }
    const { status, location } = entry.page;
    if (location) return { status, location, html: '' };
    return { status, html: fillTemplate(template, entry.page, entry.chrome) };
  }

  /** What one address shows. */
  async snapshot(url: URL): Promise<PageSnapshot> {
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : '/';
    if (isPrivatePage(path)) return { status: 200, ...privatePageMeta(path) };
    if (path === '/') return this.home();
    if (path === '/shop') {
      // Old category addresses move to the category's own page, for good (other parameters kept).
      const old = url.searchParams.get('category');
      if (old) {
        const rest = new URLSearchParams(url.searchParams);
        rest.delete('category');
        return { status: 301, location: categoryPath(old) + (rest.size ? `?${rest}` : ''), title: '' };
      }
      return this.collection(url.searchParams);
    }
    if (path === COLLECTIONS_PATH) return { status: 301, location: '/shop', title: '' };
    const collection = new RegExp(`^${COLLECTIONS_PATH}/([a-z0-9-]{1,120})$`).exec(path);
    if (collection) return this.collection(url.searchParams, collection[1]);
    const product = /^\/products\/([a-z0-9-]{1,120})$/.exec(path);
    if (product) return this.product(product[1]);
    if (path === GUIDES_PATH) return this.guideList();
    const guide = new RegExp(`^${GUIDES_PATH}/([a-z0-9-]{1,120})$`).exec(path);
    if (guide) return this.guide(guide[1]);
    const fixed = FIXED_PAGE_META[path];
    if (fixed) {
      // Garden services says "Coming soon" until the admin adds its sections: kept out of results till then.
      const empty = path === '/garden-services' && !(await this.prisma.liveHomeSection.count({ where: { page: 'SERVICES' } }));
      return {
        status: 200,
        title: fixed.title,
        description: fixed.description,
        canonical: fixed.canonical,
        ...(empty && { robots: COMING_SOON_ROBOTS }),
        main: `<h1>${esc(fixed.heading)}</h1><p>${esc(fixed.description)}</p>`,
      };
    }
    return notFound();
  }

  private async home(): Promise<PageSnapshot> {
    const [categories, featured, slides, sections] = await Promise.all([
      this.categories.findAll(),
      this.products.findFeatured(),
      this.heroSlides.listLive(),
      this.homeSections.listLive('HOME'),
    ]);
    const top = categories.filter((c) => !c.parentId);
    return {
      status: 200,
      ...HOME_META,
      data: { 'hero-slides': slides, 'home-sections:HOME': sections },
      // The first banner is the biggest thing on the home page.
      preload: slides[0]
        ? [
            ...(slides[0].mobile.length ? [{ srcset: srcSetOf(slides[0].mobile), sizes: SIZES.heroPhone, media: SIZES.phone }] : []),
            ...(slides[0].desktop.length ? [{ srcset: srcSetOf(slides[0].desktop), sizes: SIZES.heroDesktop, media: SIZES.desktop }] : []),
          ]
        : [],
      main:
        `<h1>${esc(HOME_HEADING)}</h1>` +
        `<p>${esc(HOME_META.description)}</p>` +
        `<h2>Shop by category</h2><div class="pr-chips">${top
          .map((c) => `<a href="${esc(categoryPath(c.slug))}">${esc(c.name)}</a>`)
          .join('')}</div>` +
        (featured.length ? `<h2>Bestsellers</h2>${productList(featured)}` : ''),
    };
  }

  /** /shop: all products, a category, the sale or a search. */
  /** /shop (everything, the sale or a search) or /collections/<slug> (one category). */
  private async collection(params: URLSearchParams, slug?: string): Promise<PageSnapshot> {
    const search = params.get('search')?.trim().slice(0, 100) || undefined;
    const sale = params.get('sale') === '1';
    const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);

    const category = slug ? await this.categories.findBySlug(slug).catch(() => undefined) : undefined;
    if (slug && !category) return notFound();

    const query = Object.assign(new QueryProductsDto(), { category: slug, search, sale: sale || undefined, sort: 'featured', page, pageSize: LIST_SIZE });
    // About text and questions: on a category's own first page (not a search within it), as in the store.
    const withAbout = !!slug && !search;
    const [list, all, trail, content, related] = await Promise.all([
      this.products.findAll(query),
      category ? this.categories.findAll() : Promise.resolve([]),
      category ? this.categories.trail(category.id) : Promise.resolve([]),
      withAbout ? this.categories.content(slug).catch(() => undefined) : Promise.resolve(undefined),
      withAbout ? this.guides.related({ category: slug }) : Promise.resolve([]),
    ]);
    const showAbout = !!content && page === 1;
    if (page > 1 && !list.items.length) return notFound();

    const info = { category: category && { ...category, searchPhrase: content?.searchPhrase }, search, sale, page };
    const heading = collectionHeading(info);

    // Links to nearby collections, as the store's circles: a category's subcategories, or on a
    // subcategory with none of its own, the others beside it.
    const children = category ? all.filter((c) => c.parentId === category.id) : [];
    const nearby = children.length || !category?.parentId
      ? children
      : all.filter((c) => c.parentId === category.parentId && c.id !== category.id);
    const next = page * LIST_SIZE < list.total
      ? `${slug ? categoryPath(slug) : '/shop'}?${new URLSearchParams({ ...(search && { search }), ...(sale && { sale: '1' }), page: String(page + 1) })}`
      : undefined;

    return {
      status: 200,
      ...collectionMeta(info),
      preload: list.items.slice(0, PRELOAD_CARDS).flatMap((item) => photoPreload(item.photos[0]?.variants, SIZES.productCard)),
      ...(category && {
        jsonLd: [
          jsonLdText(breadcrumbJsonLd(this.origin(), trailCrumbs(trail))),
          ...(showAbout && content.faqs.length ? [jsonLdText(faqJsonLd(content.faqs))] : []),
        ],
      }),
      ...(withAbout && {
        data: {
          ...(content && { [`category-content:${slug}`]: content }),
          [`related-guides:category:${slug}`]: related,
        },
      }),
      // The category's own photo, else its first product's.
      share: {
        type: 'website',
        image: (category && this.shareImage(category.image, category.name))
          ?? this.shareImage(list.items[0]?.photos[0]?.variants, list.items[0]?.photos[0]?.alt || heading),
      },
      main:
        (trail.length ? crumbs(trail.slice(0, -1)) : '') +
        `<h1>${esc(heading)}</h1>` +
        (category?.description ? paragraphs(category.description) : '') +
        (nearby.length
          ? `<div class="pr-chips">${nearby.map((c) => `<a href="${esc(categoryPath(c.slug))}">${esc(c.name)}</a>`).join('')}</div>`
          : '') +
        `<p>${list.total} product${list.total === 1 ? '' : 's'}</p>` +
        productList(list.items) +
        (next ? `<p><a href="${esc(next)}">Next page ›</a></p>` : '') +
        (showAbout ? aboutBlock(content) : '') +
        (page === 1 && related.length ? `<h2>Plant care guides</h2>${guideLinks(related)}` : ''),
    };
  }

  private async guideList(): Promise<PageSnapshot> {
    const list = await this.guides.list();
    return {
      status: 200,
      ...guidesMeta(list.length),
      data: { guides: list },
      preload: list.slice(0, 1).flatMap((g) => photoPreload(g.cover, SIZES.guideCard)),
      main:
        '<h1>Plant care guides</h1>' +
        '<p>Practical advice for growing plants in Indian homes, balconies and gardens: watering, light, repotting, pests and growing from seed.</p>' +
        (list.length ? guideLinks(list) : '<p>Our first guides are on their way.</p>'),
    };
  }

  private async guide(slug: string): Promise<PageSnapshot> {
    let g: Guide;
    try {
      g = await this.guides.findBySlug(slug);
    } catch (err) {
      if (err instanceof NotFoundException) return notFound();
      throw err;
    }
    const origin = this.origin();
    const share = this.shareImage(g.cover, g.title);
    const crumbsLd: Crumb[] = [{ name: 'Home', path: '/' }, { name: 'Plant care guides', path: GUIDES_PATH }, { name: g.title, path: guidePath(g.slug) }];
    const cover = g.cover?.length ? sized(g.cover, 760) : undefined;
    return {
      status: 200,
      ...guideMeta(g),
      data: { [`guide:${slug}`]: g },
      preload: photoPreload(g.cover, SIZES.guideCover),
      share: {
        type: 'article',
        image: share,
        article: { published: g.publishedAt, modified: g.updatedAt, section: g.category?.name },
      },
      jsonLd: [
        jsonLdText(articleJsonLd({
          url: origin + guidePath(g.slug),
          title: g.title,
          summary: g.summary,
          publishedAt: g.publishedAt,
          updatedAt: g.updatedAt,
          image: share?.url,
          section: g.category?.name,
          wordCount: guideWordCount(g.body),
        }, origin)),
        jsonLdText(breadcrumbJsonLd(origin, crumbsLd)),
      ],
      main:
        `<nav class="pr-crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="${GUIDES_PATH}">Plant care guides</a></nav>` +
        `<h1>${esc(g.title)}</h1><p>${esc(g.summary)}</p>` +
        `<p><small>${g.readMinutes} min read</small></p>` +
        (cover ? `<img src="${esc(cover.url)}" srcset="${esc(srcSetOf(g.cover!))}" sizes="${SIZES.guideCover}" alt="" width="${cover.width}" height="${cover.height}">` : '') +
        guideBodyHtml(g.body) +
        (g.category ? `<p><a href="${esc(categoryPath(g.category.slug))}">Shop ${esc(g.category.name)} ›</a></p>` : '') +
        (g.products.length ? `<h2>Products in this guide</h2>${productList(g.products)}` : '') +
        (g.more.length ? `<h2>More plant care guides</h2>${guideLinks(g.more)}` : ''),
    };
  }

  private async product(slug: string): Promise<PageSnapshot> {
    let p: ProductDetail;
    try {
      p = await this.products.findBySlug(slug);
    } catch (err) {
      if (err instanceof NotFoundException) return notFound();
      throw err;
    }
    const [settings, reviews, related] = await Promise.all([
      this.settings.forStore(),
      p.rating?.count ? this.reviews.list(slug, 'recent', 1).then((r) => r.items) : Promise.resolve([]),
      this.guides.related({ product: slug }),
    ]);
    const origin = this.origin();
    const photo = p.photos[0];
    const img = photo?.variants.length ? sized(photo.variants, 600) : undefined;
    const { facts, sections, specs } = p.details;

    return {
      status: 200,
      ...productMeta(p),
      data: { [`product:${slug}`]: p, [`related-guides:product:${slug}`]: related },
      preload: photoPreload(photo?.variants, SIZES.productPage),
      share: {
        type: 'product',
        image: this.shareImage(photo?.variants, photo?.alt || p.name),
        price: { amount: p.price, inStock: p.inStock },
      },
      jsonLd: [
        jsonLdText(productJsonLd(p, { origin, path: productPath(p.slug), settings, reviews })),
        jsonLdText(breadcrumbJsonLd(origin, [...trailCrumbs(p.breadcrumbs), { name: p.name, path: productPath(p.slug) }])),
      ],
      main:
        crumbs(p.breadcrumbs) +
        `<article class="pr-product">` +
        (img ? `<img src="${esc(img.url)}" srcset="${esc(srcSetOf(photo.variants))}" sizes="${SIZES.productPage}" alt="${esc(photo.alt || p.name)}" width="${img.width}" height="${img.height}">` : '') +
        `<div><h1>${esc(p.name)}</h1>` +
        (p.tagline ? `<p>${esc(p.tagline)}</p>` : '') +
        `<p class="pr-price">${esc(priceText(p))}${p.compareAtPrice ? ` <s>${esc(formatPrice(p.compareAtPrice))}</s>` : ''}</p>` +
        `<p>${p.inStock ? 'In stock' : 'Out of stock'}` +
        (p.rating ? ` · Rated ${p.rating.average.toFixed(1)} out of 5 from ${p.rating.count} review${p.rating.count === 1 ? '' : 's'}` : '') +
        `</p>` +
        (p.variants.length > 1 ? `<p>Options: ${p.variants.map((v) => `${esc(v.name)} (${esc(formatPrice(v.price))})`).join(', ')}</p>` : '') +
        (facts.length ? `<ul>${facts.map((f) => `<li><b>${esc(f.label)}:</b> ${esc(f.value)}</li>`).join('')}</ul>` : '') +
        `</div></article>` +
        `<h2>About ${esc(p.name)}</h2>${paragraphs(p.description)}` +
        sections.map((s) => `<h2>${esc(s.title)}</h2><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('') +
        (specs.length
          ? `<h2>Specifications</h2><table><tbody>${specs.map((s) => `<tr><th>${esc(s.label)}</th><td>${esc(s.value)}</td></tr>`).join('')}</tbody></table>`
          : '') +
        p.story.map((b) => `<h2>${esc(b.heading)}</h2>${paragraphs(b.text)}`).join('') +
        (p.faqs.length
          ? `<h2>Frequently asked questions</h2>${p.faqs.map((f) => `<h3>${esc(f.question)}</h3>${paragraphs(f.answer)}`).join('')}`
          : '') +
        (related.length ? `<h2>Plant care guides</h2>${guideLinks(related)}` : ''),
    };
  }

  /** A store photo as a link preview: a 1200 × 630 JPEG made from it (see ShareImageService). */
  private shareImage(variants: MediaVariant[] | undefined, alt: string): ShareInfo['image'] {
    const v = variants?.length ? sized(variants, 1200) : undefined;
    const url = v && this.shareImages.urlFor(v.url, this.origin());
    return url ? { url, ...SHARE_SIZE, alt } : undefined;
  }

  /** The site's address, e.g. https://ecotrivia.in (FRONTEND_URL). */
  private origin(): string {
    return (this.config.get<string>('frontendUrl') ?? '').replace(/\/+$/, '');
  }

  /** Header links (the store's menu, two levels deep) and the data every page's header and footer use. */
  private async chrome(): Promise<SiteChrome> {
    const [tree, categories, announcements, settings] = await Promise.all([
      this.menu.tree(),
      this.categories.findAll(),
      this.announcements.listActive(),
      this.settings.forStore(),
    ]);
    const nav = tree.flatMap((n) => [n, ...n.children]).flatMap((n) => (n.href ? [{ label: n.label, href: n.href }] : []));
    return {
      origin: this.origin(),
      nav: nav.slice(0, 40),
      // Keys as the app's useQuery caches them.
      data: { categories, 'nav-menu': tree, announcements, 'store-settings': settings },
    };
  }

  /** Only the parts of the address that change the page (stray tracking parameters share one entry). */
  private cacheKey(url: URL): string {
    const keep = ['category', 'search', 'sale', 'page'].flatMap((k) => (url.searchParams.has(k) ? [`${k}=${url.searchParams.get(k)}`] : []));
    return `${url.pathname}?${keep.join('&')}`;
  }

  private remember(key: string, entry: CacheEntry) {
    this.cache.delete(key);
    this.cache.set(key, entry);
    if (this.cache.size > CACHE_MAX) this.cache.delete(this.cache.keys().next().value!);
  }
}
