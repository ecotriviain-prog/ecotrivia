import { CURRENCY, ProductDetail, ProductOption, ProductVariant, Review, StoreSettings } from '@ecotrivia/shared-utility';

/**
 * schema.org data (JSON-LD) for search engines: price, stock, delivery, returns and reviews, so
 * Google can show them in results and list products in its free Shopping listings.
 * https://developers.google.com/search/docs/appearance/structured-data/product
 *
 * Everything here comes from what the store itself shows: never a rating, price or promise it doesn't.
 */

type Json = Record<string, unknown>;

const SCHEMA = 'https://schema.org/';
/** Reviews written out in full (the rating covers all of them). */
const MAX_REVIEWS = 5;
const MAX_IMAGES = 6;

export interface ProductLdContext {
  /** e.g. https://ecotrivia.in */
  origin: string;
  /** Product page path, e.g. /products/snake-plant. */
  path: string;
  settings: StoreSettings;
  reviews: Review[];
}

/** schema.org's own names for common options (others aren't listed in variesBy). */
export const VARIES_BY: Record<string, string> = {
  size: 'size', colour: 'color', color: 'color', material: 'material', pattern: 'pattern', pack: 'size', 'pack size': 'size',
};

const largest = (variants: { url: string }[]) => variants[variants.length - 1]?.url;

/** Delivery cost and time for one item of this price, from the store's delivery settings. */
function shippingDetails(price: number, settings: StoreSettings): Json {
  const { fee, freeOver } = settings.delivery;
  const free = fee === 0 || (freeOver !== undefined && price >= freeOver);
  const plan = settings.estimate;
  const days = plan ? [...plan.zones, plan.rest] : [];
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: free ? 0 : fee, currency: CURRENCY },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
    ...(plan && {
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        // An order after the cut-off counts from the next day.
        handlingTime: { '@type': 'QuantitativeValue', minValue: plan.dispatchDays, maxValue: plan.dispatchDays + 1, unitCode: 'DAY' },
        transitTime: {
          '@type': 'QuantitativeValue',
          minValue: Math.min(...days.map((d) => d.minDays)),
          maxValue: Math.max(...days.map((d) => d.maxDays)),
          unitCode: 'DAY',
        },
      },
    }),
  };
}

/**
 * Plants are never sent back (damage is covered by the plant guarantee instead); other items go
 * back within the returns window while returns are on. Absent while they're off: no promise made.
 */
function returnPolicy(product: ProductDetail, settings: StoreSettings): Json | undefined {
  if (product.type === 'PLANT') {
    return { '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCategory: `${SCHEMA}MerchantReturnNotPermitted` };
  }
  if (settings.returnsDays === undefined) return undefined;
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'IN',
    returnPolicyCategory: `${SCHEMA}MerchantReturnFiniteReturnWindow`,
    merchantReturnDays: settings.returnsDays,
    ...(settings.returnFee
      ? { returnFees: `${SCHEMA}ReturnShippingFees`, returnShippingFeesAmount: { '@type': 'MonetaryAmount', value: settings.returnFee, currency: CURRENCY } }
      : { returnFees: `${SCHEMA}FreeReturn` }),
  };
}

function offer(product: ProductDetail, v: ProductVariant, url: string, settings: StoreSettings): Json {
  const policy = returnPolicy(product, settings);
  return {
    '@type': 'Offer',
    url,
    priceCurrency: CURRENCY,
    price: v.price,
    // The sale's "was" price, shown struck through.
    ...(v.compareAtPrice !== undefined && v.compareAtPrice > v.price && {
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        priceType: `${SCHEMA}StrikethroughPrice`,
        price: v.compareAtPrice,
        priceCurrency: CURRENCY,
      },
    }),
    availability: `${SCHEMA}${v.stock > 0 ? 'InStock' : 'OutOfStock'}`,
    itemCondition: `${SCHEMA}NewCondition`,
    seller: { '@type': 'Organization', name: 'EcoTrivia' },
    shippingDetails: shippingDetails(v.price, settings),
    ...(policy && { hasMerchantReturnPolicy: policy }),
  };
}

function ratings(product: ProductDetail, reviews: Review[]): Json {
  if (!product.rating?.count) return {};
  return {
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Math.round(product.rating.average * 10) / 10,
      reviewCount: product.rating.count,
      bestRating: 5,
      worstRating: 1,
    },
    ...(reviews.length && {
      review: reviews.slice(0, MAX_REVIEWS).map((r) => ({
        '@type': 'Review',
        reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
        author: { '@type': 'Person', name: r.authorName },
        datePublished: r.createdAt.slice(0, 10),
        ...(r.title && { name: r.title }),
        reviewBody: r.body,
      })),
    }),
  };
}

const variesBy = (options: ProductOption[]) => [
  ...new Set(options.flatMap((o) => (VARIES_BY[o.name.trim().toLowerCase()] ? [`${SCHEMA}${VARIES_BY[o.name.trim().toLowerCase()]}`] : []))),
];

/**
 * A product's JSON-LD: one Product with its offer, or for a product with options a ProductGroup
 * with one Product per option (each linking to the page with ?variant=<id>).
 */
export function productJsonLd(product: ProductDetail, ctx: ProductLdContext): Json {
  const url = ctx.origin + ctx.path;
  const images = product.photos.slice(0, MAX_IMAGES).flatMap((p) => (p.variants.length ? [largest(p.variants)] : []));
  const category = product.breadcrumbs.map((c) => c.name).join(' > ');
  const shared = {
    description: product.description.replace(/\s+/g, ' ').trim().slice(0, 5000),
    ...(category && { category }),
  };

  if (product.variants.length <= 1) {
    const v = product.variants[0];
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      url,
      image: images,
      ...shared,
      ...(v?.sku && { sku: v.sku }),
      ...(v && { offers: offer(product, v, url, ctx.settings) }),
      ...ratings(product, ctx.reviews),
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    name: product.name,
    url,
    image: images,
    ...shared,
    productGroupID: product.id,
    ...(variesBy(product.options).length && { variesBy: variesBy(product.options) }),
    ...ratings(product, ctx.reviews),
    hasVariant: product.variants.map((v) => {
      const variantUrl = `${url}?variant=${encodeURIComponent(v.id)}`;
      const photo = v.photoIndex !== undefined ? product.photos[v.photoIndex] : undefined;
      return {
        '@type': 'Product',
        name: `${product.name} – ${v.name}`,
        url: variantUrl,
        image: photo?.variants.length ? largest(photo.variants) : images[0],
        ...(v.sku && { sku: v.sku }),
        ...Object.fromEntries(
          product.options.flatMap((o, i) => {
            const prop = VARIES_BY[o.name.trim().toLowerCase()];
            return prop && v.options[i] ? [[prop, v.options[i]]] : [];
          }),
        ),
        offers: offer(product, v, variantUrl, ctx.settings),
      };
    }),
  };
}

/** JSON for a <script type="application/ld+json">: "<" escaped so text can't close the tag. */
export const jsonLdText = (data: Json): string => JSON.stringify(data).replace(/</g, '\\u003c');

/** One step of a breadcrumb trail; the last (the page itself) may have no path. */
export interface Crumb {
  name: string;
  path?: string;
}

/**
 * The page's place in the store (Home › Plants › Indoor Plants), so results show that trail
 * instead of a bare address. https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
 */
export function breadcrumbJsonLd(origin: string, crumbs: Crumb[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      ...(c.path !== undefined && { item: origin + c.path }),
    })),
  };
}

/**
 * FAQPage for questions shown on the page (a collection's). Google shows FAQ results only for a few
 * kinds of site now, but other search engines and AI answers still read it.
 */
export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

/** What an Article needs from a guide (dates as ISO strings, image as an absolute address). */
export interface ArticleLdInput {
  url: string;
  title: string;
  summary: string;
  publishedAt: string;
  updatedAt: string;
  image?: string;
  section?: string;
  wordCount: number;
}

/** A plant care guide as an Article, written and published by the shop itself. */
export function articleJsonLd(a: ArticleLdInput, origin: string): Json {
  const shop = { '@type': 'Organization', name: 'EcoTrivia', url: origin + '/' };
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title.slice(0, 110),
    description: a.summary,
    ...(a.image && { image: [a.image] }),
    datePublished: a.publishedAt,
    dateModified: a.updatedAt,
    author: shop,
    publisher: { ...shop, logo: { '@type': 'ImageObject', url: origin + '/brand/logo.png', width: 400, height: 185 } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': a.url },
    ...(a.section && { articleSection: a.section }),
    wordCount: a.wordCount,
    inLanguage: 'en-IN',
  };
}

