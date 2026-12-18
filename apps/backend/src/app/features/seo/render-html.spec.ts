import { metaSummary as summary } from '@ecotrivia/shared-utility';
import { esc, fillTemplate, isUsableTemplate, paragraphs } from './render-html';

const TEMPLATE = `<!doctype html>
<html lang="en">
  <head>
    <meta name="description" content="Old description" />
    <title>Old title</title>
    <script type="module" src="/assets/index-abc.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

const chrome = { origin: 'https://ecotrivia.in', data: {}, nav: [{ label: 'Plants', href: '/shop?category=plants' }, { label: 'Bad', href: 'javascript:alert(1)' }] };

describe('fillTemplate', () => {
  it('replaces the title and description and puts the copy before #root', () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: 'Snake Plant | EcoTrivia', description: 'Easy care', main: '<h1>Snake Plant</h1>' }, chrome);
    expect(html).toContain('<title>Snake Plant | EcoTrivia</title>');
    expect(html).toContain('<meta name="description" content="Easy care" />');
    expect(html).not.toContain('Old description');
    expect(html).toMatch(/<div id="prerender">[\s\S]*<h1>Snake Plant<\/h1>[\s\S]*<\/div><div id="root"><\/div>/);
    expect(html).toContain('/assets/index-abc.js');
  });

  it('escapes text from the database and drops unsafe menu links', () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: '</title><script>x()</script>', description: '"><script>', main: '<p>ok</p>' }, chrome);
    expect(html).not.toContain('<script>x()');
    expect(html).toContain('&lt;/title&gt;');
    expect(html).not.toContain('"><script>');
    expect(html).toContain('href="/shop?category=plants"');
    expect(html).not.toContain('javascript:');
  });

  it('names the canonical address, except on pages kept out of results', () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: 'Plants', canonical: '/collections/plants?page=2' }, chrome);
    expect(html).toContain('<link rel="canonical" href="https://ecotrivia.in/collections/plants?page=2" />');
    const hidden = fillTemplate(TEMPLATE, { status: 200, title: 'Search', canonical: '/shop', robots: 'noindex, follow' }, chrome);
    expect(hidden).not.toContain('rel="canonical"');
  });

  it('private pages get noindex and no copy', () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: 'EcoTrivia', robots: 'noindex, nofollow' }, chrome);
    expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(html).not.toContain('prerender');
  });

  it('`$` in text is kept as is (not read as a replacement pattern)', () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: "Pay $' $& later", main: "<p>$'</p>" }, chrome);
    expect(html).toContain('<title>Pay $&#39; $&amp; later</title>');
    expect(html).toContain("<p>$'</p>");
  });
});

describe('share tags', () => {
  it('a product: its photo, price and stock; title without the site name', () => {
    const html = fillTemplate(TEMPLATE, {
      status: 200, title: 'Snake Plant – Buy Online at ₹499 | EcoTrivia', description: 'Hardy', canonical: '/products/snake-plant',
      share: { type: 'product', image: { url: 'https://x/a-1200.webp', width: 1200, height: 1200, alt: 'Snake "plant"' }, price: { amount: 499, inStock: true } },
    }, chrome);
    expect(html).toContain('<meta property="og:type" content="product" />');
    expect(html).toContain('<meta property="og:title" content="Snake Plant – Buy Online at ₹499" />');
    expect(html).toContain('<meta property="og:url" content="https://ecotrivia.in/products/snake-plant" />');
    expect(html).toContain('<meta property="og:image" content="https://x/a-1200.webp" />');
    expect(html).toContain('<meta property="og:image:alt" content="Snake &quot;plant&quot;" />');
    expect(html).toContain('<meta property="product:price:amount" content="499.00" />');
    expect(html).toContain('<meta property="product:availability" content="in stock" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });

  it("other pages: the site's share card", () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: 'Terms of Service | EcoTrivia', canonical: '/terms' }, chrome);
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<meta property="og:image" content="https://ecotrivia.in/og-image.jpg" />');
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
  });

  it('none on missing or private pages', () => {
    expect(fillTemplate(TEMPLATE, { status: 404, title: 'Page not found', robots: 'noindex, follow' }, chrome)).not.toContain('og:');
    expect(fillTemplate(TEMPLATE, { status: 200, title: 'Your cart', robots: 'noindex, nofollow' }, chrome)).not.toContain('og:');
  });
});

describe('initial data', () => {
  it('puts shared and page data before #root, escaped', () => {
    const html = fillTemplate(TEMPLATE, { status: 200, title: 'x', data: { 'product:a': { name: '</script><b>' } } }, { ...chrome, data: { categories: [1] } });
    const json = /<script id="initial-data" type="application\/json">(.*?)<\/script><div id="root">/.exec(html)?.[1];
    expect(json).toBeDefined();
    expect(json).not.toContain('</script>');
    expect(JSON.parse(json!)).toEqual({ categories: [1], 'product:a': { name: '</script><b>' } });
  });
});

describe('helpers', () => {
  it('summary cuts at a word with an ellipsis', () => {
    expect(summary('short text')).toBe('short text');
    const long = summary('word '.repeat(60), 40);
    expect(long.length).toBeLessThanOrEqual(40);
    expect(long.endsWith('word…')).toBe(true);
  });

  it('paragraphs splits on blank lines and escapes', () => {
    expect(paragraphs('One <b>\n\nTwo\nlines')).toBe('<p>One &lt;b&gt;</p><p>Two<br>lines</p>');
  });

  it('esc handles empty values', () => {
    expect(esc(undefined)).toBe('');
    expect(esc(5)).toBe('5');
  });

  it('recognises a template it can fill', () => {
    expect(isUsableTemplate(TEMPLATE)).toBe(true);
    expect(isUsableTemplate('<html><body></body></html>')).toBe(false);
  });
});
