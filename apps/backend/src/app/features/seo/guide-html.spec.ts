import { guideBlocks, guideReadMinutes, guideWordCount } from '@ecotrivia/shared-utility';
import { guideBodyHtml } from './guide-html';
import { articleJsonLd } from './structured-data';

const BODY = [
  'Snake plants are **tough**. See [low light plants](/collections/low-light-plants).',
  'Second line of the same paragraph.',
  '',
  '## Watering',
  '',
  '- In summer, every [two weeks](https://example.org/x).',
  '- Never [click](javascript:alert(1)) here.',
  'After the list.',
  '',
  '## Watering',
  '### Small <b>heading</b>',
].join('\n');

describe('guideBlocks', () => {
  const blocks = guideBlocks(BODY);

  it('joins paragraph lines and reads bold and links', () => {
    expect(blocks[0]).toEqual({
      type: 'p',
      inline: [
        { text: 'Snake plants are ' },
        { text: 'tough', bold: true },
        { text: '. See ' },
        { text: 'low light plants', href: '/collections/low-light-plants' },
        { text: '. Second line of the same paragraph.' },
      ],
    });
  });

  it('makes headings with unique ids, and lists from "- " lines', () => {
    expect(blocks.map((b) => b.type)).toEqual(['p', 'h2', 'ul', 'p', 'h2', 'h3']);
    expect(blocks[1]).toMatchObject({ text: 'Watering', id: 'watering' });
    expect(blocks[4]).toMatchObject({ id: 'watering-2' });
    expect(blocks[2].type === 'ul' && blocks[2].items).toHaveLength(2);
  });

  it('keeps only site paths and https links', () => {
    const list = blocks[2].type === 'ul' ? blocks[2].items : [];
    expect(list[0]).toContainEqual({ text: 'two weeks', href: 'https://example.org/x' });
    expect(list[1]).toContainEqual({ text: 'click' });
    expect(guideBlocks('[x](//evil.example)')[0]).toEqual({ type: 'p', inline: [{ text: 'x' }] });
  });
});

describe('guideBodyHtml', () => {
  it('escapes text and writes only checked links', () => {
    const html = guideBodyHtml(BODY);
    expect(html).toContain('<h2 id="watering">Watering</h2>');
    expect(html).toContain('<h3 id="small-bheadingb">Small &lt;b&gt;heading&lt;/b&gt;</h3>');
    expect(html).toContain('<a href="/collections/low-light-plants">low light plants</a>');
    expect(html).toContain('<a href="https://example.org/x" rel="noopener">two weeks</a>');
    expect(html).not.toContain('javascript');
    expect(html).toContain('<li>Never click here.</li>');
    expect(guideBodyHtml('[Snake plant](https://en.wikipedia.org/wiki/Dracaena_(plant))')).toContain('href="https://en.wikipedia.org/wiki/Dracaena_(plant)"');
  });
});

describe('reading time', () => {
  it('counts words without formatting marks', () => {
    expect(guideWordCount('## Light\n\n- **Bright** [indirect](/x) light')).toBe(4);
    expect(guideReadMinutes('word '.repeat(450))).toBe(2);
    expect(guideReadMinutes('short')).toBe(1);
  });
});

describe('articleJsonLd', () => {
  it('describes the guide as an Article by the shop', () => {
    const ld = articleJsonLd({
      url: 'https://ecotrivia.in/guides/x', title: 'How to repot a plant', summary: 'Steps.', publishedAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-10T00:00:00.000Z', image: 'https://ecotrivia.in/a.jpg', section: 'Plant Care', wordCount: 500,
    }, 'https://ecotrivia.in');
    expect(ld).toMatchObject({
      '@type': 'Article',
      headline: 'How to repot a plant',
      image: ['https://ecotrivia.in/a.jpg'],
      datePublished: '2026-12-01T00:00:00.000Z',
      dateModified: '2026-12-10T00:00:00.000Z',
      author: { '@type': 'Organization', name: 'EcoTrivia' },
      publisher: { logo: { url: 'https://ecotrivia.in/brand/logo.png' } },
      mainEntityOfPage: { '@id': 'https://ecotrivia.in/guides/x' },
      articleSection: 'Plant Care',
      wordCount: 500,
    });
  });
});
