import type { StoreSettings } from '@ecotrivia/shared-utility';
import type { FeedProduct } from '../products/products.service';
import { feedItems, merchantFeedXml } from './merchant-feed';

const photo = (key: string) => ({ alt: key, width: 1200, height: 1200, variants: [{ width: 400, height: 400, url: `https://x/${key}-400.webp` }, { width: 1200, height: 1200, url: `https://x/${key}-1200.webp` }] });
const settings: StoreSettings = { giftNotes: false, delivery: { fee: 79, freeOver: 999 } };
const ctx = {
  origin: 'https://ecotrivia.in',
  settings,
  categories: new Map([['c1', { name: 'Plants' }], ['c2', { name: 'Indoor Plants', parentId: 'c1' }]]),
};
const base: FeedProduct = {
  id: 'p1', slug: 'snake-plant', name: 'Snake Plant', type: 'PLANT', categoryId: 'c2', description: 'Hardy &\n\n<easy> care.\u0007',
  bulkOnly: false, searchTitle: '', searchPhrase: '', options: [], photos: [photo('a'), photo('b')],
  variants: [{ id: 'v1', name: 'Default', options: [], price: 499, compareAtPrice: 699, stock: 3 }],
};
/** The item's own fields (the shipping block's nested price left out). */
const fields = (item: string) => Object.fromEntries([...item.replace(/<g:shipping>.*?<\/g:shipping>/, '').matchAll(/<g:([a-z_]+)>([^<]*)<\/g:\1>/g)].map((m) => [m[1], m[2]]));

describe('merchant feed', () => {
  it('one item per product without options: sale price, stock, shipping, category path', () => {
    const [item, ...rest] = feedItems(base, ctx);
    expect(rest).toHaveLength(0);
    expect(fields(item)).toMatchObject({
      id: 'v1', title: 'Snake Plant', link: 'https://ecotrivia.in/products/snake-plant',
      image_link: 'https://x/a-1200.webp', additional_image_link: 'https://x/b-1200.webp',
      availability: 'in_stock', price: '699.00 INR', sale_price: '499.00 INR', condition: 'new',
      brand: 'EcoTrivia', identifier_exists: 'no', product_type: 'Plants &gt; Indoor Plants',
    });
    expect(fields(item).description).toBe('Hardy &amp; &lt;easy&gt; care.');
    expect(item).toContain('<g:shipping><g:country>IN</g:country><g:price>79.00 INR</g:price></g:shipping>');
    expect(item).not.toContain('item_group_id');
  });

  it('options: one item each, grouped, with their own link, photo, size and free delivery over the threshold', () => {
    const items = feedItems({
      ...base,
      options: [{ name: 'Size', swatches: false, values: [] } as never],
      variants: [
        { id: 'v1', name: 'Small', options: ['Small'], price: 499, stock: 0, photoIndex: 1 },
        { id: 'v2', name: 'Large', options: ['Large'], price: 1299, stock: 2 },
      ],
    }, ctx).map(fields);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      id: 'v1', title: 'Snake Plant – Small', item_group_id: 'p1', size: 'Small', availability: 'out_of_stock',
      link: 'https://ecotrivia.in/products/snake-plant?variant=v1', image_link: 'https://x/b-1200.webp', price: '499.00 INR',
    });
    expect(items[0].sale_price).toBeUndefined();
    expect(feedItems({ ...base, variants: [{ id: 'v2', name: 'L', options: [], price: 1299, stock: 2 }] }, ctx)[0]).toContain('<g:price>0.00 INR</g:price></g:shipping>');
  });

  it('puts search words in titles: the hand-written title, else the name and its category phrase', () => {
    const title = (p: Partial<FeedProduct>) => fields(feedItems({ ...base, ...p }, ctx)[0]).title;
    expect(title({ searchPhrase: 'Low Light Indoor Plants' })).toBe('Snake Plant – Low Light Indoor Plants');
    expect(title({ name: 'Indoor Plants Combo', searchPhrase: 'Indoor Plants' })).toBe('Indoor Plants Combo');
    expect(title({ searchTitle: 'Snake Plant (Sansevieria) – Air Purifying Indoor Plant', searchPhrase: 'Indoor Plants' }))
      .toBe('Snake Plant (Sansevieria) – Air Purifying Indoor Plant');
    const options = { options: [{ name: 'Size', swatches: false, values: [] } as never], variants: [{ id: 'v1', name: 'Small', options: ['Small'], price: 499, stock: 1 }, { id: 'v2', name: 'Large', options: ['Large'], price: 899, stock: 1 }] };
    expect(title({ ...options, searchPhrase: 'Indoor Plants' })).toBe('Snake Plant – Small – Indoor Plants');
  });

  it('leaves out quote-only products and products without photos', () => {
    expect(feedItems({ ...base, bulkOnly: true }, ctx)).toEqual([]);
    expect(feedItems({ ...base, photos: [] }, ctx)).toEqual([]);
  });

  it('wraps items in an RSS channel with the g: namespace', () => {
    const xml = merchantFeedXml([base], ctx);
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0" xmlns:g="http:\/\/base.google.com\/ns\/1.0">/);
    expect(xml.match(/<item>/g)).toHaveLength(1);
    expect(xml.trim().endsWith('</channel>\n</rss>')).toBe(true);
  });
});
