import { sitemapXml } from './sitemap.service';

describe('sitemapXml', () => {
  it('lists absolute addresses with last change and photos, escaped', () => {
    const xml = sitemapXml('https://ecotrivia.in', [
      { path: '/', lastmod: new Date('2026-12-18T10:00:00Z') },
      { path: '/shop?category=a&b', images: ['https://ecotrivia.in/api/media/p-1200.webp'] },
    ]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<url><loc>https://ecotrivia.in/</loc><lastmod>2026-12-18</lastmod></url>');
    expect(xml).toContain('<loc>https://ecotrivia.in/shop?category=a&amp;b</loc>');
    expect(xml).toContain('<image:image><image:loc>https://ecotrivia.in/api/media/p-1200.webp</image:loc></image:image>');
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
  });
});
