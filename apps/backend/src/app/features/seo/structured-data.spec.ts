import type { ProductDetail, Review, StoreSettings } from '@ecotrivia/shared-utility';
import { breadcrumbJsonLd, faqJsonLd, jsonLdText, productJsonLd } from './structured-data';

const photo = (key: string) => ({ alt: key, width: 1200, height: 1200, variants: [{ width: 400, height: 400, url: `https://x/${key}-400.webp` }, { width: 1200, height: 1200, url: `https://x/${key}-1200.webp` }] });

const base = {
  id: 'p1', slug: 'snake-plant', name: 'Snake Plant', type: 'POT', description: 'Hardy.\n\nEasy  care.',
  price: 499, maxPrice: 499, inStock: true, photos: [photo('a'), photo('b')], options: [],
  variants: [{ id: 'v1', name: 'Default', options: [], price: 499, compareAtPrice: 699, stock: 3, sku: 'SN-1' }],
  breadcrumbs: [{ slug: 'plants', name: 'Plants' }, { slug: 'indoor', name: 'Indoor Plants' }],
} as unknown as ProductDetail;

const settings: StoreSettings = { giftNotes: false, delivery: { fee: 79, freeOver: 999 }, returnsDays: 7 };
const ctx = { origin: 'https://ecotrivia.in', path: '/products/snake-plant', settings, reviews: [] as Review[] };

describe('productJsonLd', () => {
  it('one option: a Product with price, sale price, stock, delivery fee and returns', () => {
    const ld = productJsonLd(base, ctx) as any;
    expect(ld['@type']).toBe('Product');
    expect(ld.url).toBe('https://ecotrivia.in/products/snake-plant');
    expect(ld.image).toEqual(['https://x/a-1200.webp', 'https://x/b-1200.webp']);
    expect(ld.description).toBe('Hardy. Easy care.');
    expect(ld.category).toBe('Plants > Indoor Plants');
    expect(ld.sku).toBe('SN-1');
    expect(ld.offers).toMatchObject({
      price: 499, priceCurrency: 'INR', availability: 'https://schema.org/InStock',
      priceSpecification: { priceType: 'https://schema.org/StrikethroughPrice', price: 699 },
      shippingDetails: { shippingRate: { value: 79, currency: 'INR' } },
      hasMerchantReturnPolicy: { merchantReturnDays: 7, returnFees: 'https://schema.org/FreeReturn' },
    });
    expect(ld.offers.shippingDetails.deliveryTime).toBeUndefined(); // estimates off: no delivery-time promise
    expect(ld.aggregateRating).toBeUndefined(); // no reviews: no rating
  });

  it('free delivery over the threshold; delivery time from the plan when estimates are on', () => {
    const plan = { dispatchDays: 1, cutoffHour: 14, shipDays: [1, 2, 3, 4, 5, 6], zones: [{ label: 'City', prefixes: ['560'], minDays: 1, maxDays: 2 }], rest: { minDays: 4, maxDays: 8 } };
    const dear = { ...base, variants: [{ ...base.variants[0], price: 1200, compareAtPrice: undefined }] } as ProductDetail;
    const ld = productJsonLd(dear, { ...ctx, settings: { ...settings, estimate: plan } }) as any;
    expect(ld.offers.shippingDetails.shippingRate.value).toBe(0);
    expect(ld.offers.priceSpecification).toBeUndefined();
    expect(ld.offers.shippingDetails.deliveryTime).toMatchObject({ handlingTime: { minValue: 1, maxValue: 2 }, transitTime: { minValue: 1, maxValue: 8 } });
  });

  it('plants are never returnable; with returns off other items make no return promise', () => {
    const plant = productJsonLd({ ...base, type: 'PLANT' } as ProductDetail, ctx) as any;
    expect(plant.offers.hasMerchantReturnPolicy.returnPolicyCategory).toBe('https://schema.org/MerchantReturnNotPermitted');
    const off = productJsonLd(base, { ...ctx, settings: { giftNotes: false, delivery: { fee: 0 } } }) as any;
    expect(off.offers.hasMerchantReturnPolicy).toBeUndefined();
    expect(off.offers.shippingDetails.shippingRate.value).toBe(0);
  });

  it('several options: a ProductGroup with one Product per option, linked by ?variant=', () => {
    const group = {
      ...base,
      options: [{ name: 'Size', swatches: false, values: ['Small', 'Large'] }],
      variants: [
        { id: 'v1', name: 'Small', options: ['Small'], price: 499, stock: 0, photoIndex: 1 },
        { id: 'v2', name: 'Large', options: ['Large'], price: 899, stock: 2 },
      ],
      rating: { average: 4.66, count: 3 },
    } as unknown as ProductDetail;
    const reviews = [{ id: 'r', rating: 5, title: 'Lovely', body: 'Healthy plant', authorName: 'Asha', createdAt: '2026-12-01T10:00:00Z', photos: [] }];
    const ld = productJsonLd(group, { ...ctx, reviews }) as any;
    expect(ld['@type']).toBe('ProductGroup');
    expect(ld.variesBy).toEqual(['https://schema.org/size']);
    expect(ld.hasVariant).toHaveLength(2);
    expect(ld.hasVariant[0]).toMatchObject({
      name: 'Snake Plant – Small', size: 'Small', image: 'https://x/b-1200.webp',
      url: 'https://ecotrivia.in/products/snake-plant?variant=v1',
      offers: { price: 499, availability: 'https://schema.org/OutOfStock' },
    });
    expect(ld.aggregateRating).toMatchObject({ ratingValue: 4.7, reviewCount: 3 });
    expect(ld.review[0]).toMatchObject({ author: { name: 'Asha' }, datePublished: '2026-12-01', reviewRating: { ratingValue: 5 } });
  });

  it('text that looks like a closing tag stays inside the script', () => {
    const text = jsonLdText(productJsonLd({ ...base, name: '</script><b>x' } as ProductDetail, ctx));
    expect(text).not.toContain('</script>');
    expect(JSON.parse(text).name).toBe('</script><b>x');
  });
});

describe('breadcrumbJsonLd', () => {
  it('numbers the steps from 1 with absolute links', () => {
    const ld = breadcrumbJsonLd('https://ecotrivia.in', [
      { name: 'Home', path: '/' },
      { name: 'Plants', path: '/shop?category=plants' },
      { name: 'Snake Plant' },
    ]) as any;
    expect(ld['@type']).toBe('BreadcrumbList');
    expect(ld.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://ecotrivia.in/' },
      { '@type': 'ListItem', position: 2, name: 'Plants', item: 'https://ecotrivia.in/shop?category=plants' },
      { '@type': 'ListItem', position: 3, name: 'Snake Plant' },
    ]);
  });
});

describe('faqJsonLd', () => {
  it('lists each shown question with its answer', () => {
    const ld = faqJsonLd([{ question: 'How often should I water?', answer: 'When the top soil is dry.' }]);
    expect(ld).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: 'How often should I water?', acceptedAnswer: { '@type': 'Answer', text: 'When the top soil is dry.' } },
      ],
    });
  });
});
