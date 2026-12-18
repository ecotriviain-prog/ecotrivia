import { CURRENCY, productPath, productSearchName, StoreSettings } from '@ecotrivia/shared-utility';
import type { FeedProduct } from '../products/products.service';
import { esc } from './render-html';
import { VARIES_BY } from './structured-data';

/**
 * The Google Merchant Center product feed (RSS 2.0 with Google's g: fields): one item per option a
 * shopper can buy, grouped by product, so products appear in Google Shopping's free listings.
 * https://support.google.com/merchants/answer/7052112
 *
 * Prices, stock and delivery cost are the store's own, at the time the feed is read.
 */

/** Google's limits. */
const MAX_TITLE = 150;
const MAX_DESCRIPTION = 5000;
const MAX_EXTRA_IMAGES = 10;

export const FEED_BRAND = 'EcoTrivia';

export interface FeedContext {
  /** e.g. https://ecotrivia.in */
  origin: string;
  settings: StoreSettings;
  /** Each category's name and parent, for "Plants > Indoor Plants". */
  categories: Map<string, { name: string; parentId?: string }>;
}

/** Characters XML forbids (control codes pasted along with copied text). */
const clean = (text: string) => text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
const tag = (name: string, value: string | number) => `<g:${name}>${esc(clean(String(value)))}</g:${name}>`;
const money = (amount: number) => `${amount.toFixed(2)} ${CURRENCY}`;
const largest = (variants: { url: string }[]) => variants[variants.length - 1]?.url;

function categoryTrail(categoryId: string, categories: FeedContext['categories']): string {
  const names: string[] = [];
  for (let id: string | undefined = categoryId; id && names.length < 5; id = categories.get(id)?.parentId) {
    const c = categories.get(id);
    if (!c) break;
    names.unshift(c.name);
  }
  return names.join(' > ');
}

/** The feed's items for one product: one per option, or one for a product without options. */
export function feedItems(product: FeedProduct, ctx: FeedContext): string[] {
  // Sold only by quote, or nothing to show: Google would reject the item, or the shopper couldn't buy it.
  if (product.bulkOnly || !product.photos.length) return [];
  const url = ctx.origin + productPath(product.slug);
  const description = clean(product.description).replace(/\s+/g, ' ').trim().slice(0, MAX_DESCRIPTION);
  const productType = categoryTrail(product.categoryId, ctx.categories);
  const photos = product.photos.flatMap((p) => (p.variants.length ? [largest(p.variants)] : []));
  const grouped = product.variants.length > 1;
  const { fee, freeOver } = ctx.settings.delivery;

  return product.variants.map((v) => {
    const own = v.photoIndex !== undefined ? photos[v.photoIndex] : undefined;
    const main = own ?? photos[0];
    const extra = photos.filter((p) => p !== main).slice(0, MAX_EXTRA_IMAGES);
    const onSale = v.compareAtPrice !== undefined && v.compareAtPrice > v.price;
    const free = fee === 0 || (freeOver !== undefined && v.price >= freeOver);
    // Search words in the title (Google matches shopping searches against it), after the option that tells
    // listings apart: "Star Ceramic Pot – Large / White – Ceramic Pots for Plants".
    const handWritten = product.searchTitle.trim();
    const title = (handWritten
      ? (grouped ? `${handWritten} – ${v.name}` : handWritten)
      : productSearchName({ name: grouped ? `${product.name} – ${v.name}` : product.name, searchPhrase: product.searchPhrase })
    ).slice(0, MAX_TITLE);
    // Option values Google knows by name (Size, Colour, Material, Pattern); others stay in the title.
    const known = product.options.flatMap((o, i) => {
      const field = VARIES_BY[o.name.trim().toLowerCase()];
      return field && v.options[i] ? [tag(field, v.options[i])] : [];
    });
    return [
      '<item>',
      tag('id', v.id),
      tag('title', title),
      tag('description', description || product.name),
      tag('link', grouped ? `${url}?variant=${encodeURIComponent(v.id)}` : url),
      tag('image_link', main),
      ...extra.map((src) => tag('additional_image_link', src)),
      tag('availability', v.stock > 0 ? 'in_stock' : 'out_of_stock'),
      // On sale: the regular price is the "was" price and the sale price is what the shopper pays.
      tag('price', money(onSale ? v.compareAtPrice! : v.price)),
      ...(onSale ? [tag('sale_price', money(v.price))] : []),
      tag('condition', 'new'),
      tag('brand', FEED_BRAND),
      // Plants, seeds and our own pots have no barcode (GTIN) or maker's part number.
      tag('identifier_exists', 'no'),
      ...(grouped ? [tag('item_group_id', product.id)] : []),
      ...(productType ? [tag('product_type', productType)] : []),
      ...known,
      `<g:shipping>${tag('country', 'IN')}${tag('price', money(free ? 0 : fee))}</g:shipping>`,
      '</item>',
    ].join('');
  });
}

export function merchantFeedXml(products: FeedProduct[], ctx: FeedContext): string {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n' +
    `<title>${FEED_BRAND}</title>\n<link>${esc(ctx.origin)}/</link>\n` +
    '<description>Plants, pots, seeds and garden supplies from EcoTrivia</description>\n' +
    products.flatMap((p) => feedItems(p, ctx)).join('\n') +
    '\n</channel>\n</rss>\n'
  );
}
