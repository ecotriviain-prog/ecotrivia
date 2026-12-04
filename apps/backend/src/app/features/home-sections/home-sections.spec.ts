import { cleanHomeSection, homeSectionProblems, HomeSectionInput } from '@ecotrivia/shared-utility';

const base = (over: Partial<HomeSectionInput>): HomeSectionInput => ({
  kind: 'PRODUCTS', title: 'Our picks', subtitle: null, tone: 'PLAIN', isActive: true, config: {}, items: [], ...over,
});
const problems = (over: Partial<HomeSectionInput>) => homeSectionProblems(cleanHomeSection(base(over)));

describe('home section rules', () => {
  it('product rows default to 8 featured products', () => {
    const s = cleanHomeSection(base({}));
    expect(s.config).toEqual({ source: 'FEATURED', limit: 8 });
    expect(homeSectionProblems(s)).toEqual([]);
  });

  it('a category row needs its category and a sensible size', () => {
    expect(problems({ config: { source: 'CATEGORY', limit: 30 } })).toEqual(['Choose the category', 'Show 4–12 products']);
  });

  it('drops item fields the kind does not use and items on kinds without items', () => {
    const s = cleanHomeSection(base({ items: [{ title: 'x' }] }));
    expect(s.items).toEqual([]);
    const r = cleanHomeSection(base({ kind: 'REVIEWS', items: [{ text: ' Lovely ', title: 'Asha', rating: 5, linkUrl: '/x', imageId: 'a' }] }));
    expect(r.items[0]).toEqual({ text: 'Lovely', title: 'Asha', rating: 5, city: undefined });
  });

  it('banner layouts need the right number of banners', () => {
    const one = [{ imageId: 'a', title: 'Offer' }];
    expect(problems({ kind: 'BANNERS', title: null, config: { layout: 'WIDE' }, items: one })).toEqual([]);
    expect(problems({ kind: 'BANNERS', title: null, config: { layout: 'TILES' }, items: one })).toContain('Banner tiles come in rows of 2 or 3');
  });

  it('comparison rows need one mark per column', () => {
    const p = problems({
      kind: 'COMPARISON',
      config: { columns: ['Us', 'Others'] },
      items: [{ title: 'Soil', cells: [{ mark: 'YES' }] }, { title: 'Pots', cells: [{ mark: 'YES' }, { mark: 'NO' }] }],
    });
    expect(p).toEqual(['Row 1: add a mark for every column']);
  });

  it('links must be paths or https, and a help banner needs its button', () => {
    expect(problems({ kind: 'HELP', config: { buttonLabel: 'Chat', buttonUrl: 'javascript:alert(1)' } }))
      .toContain('Button link: a path like /shop, an https:// address, mailto: or tel:');
    expect(problems({ kind: 'HELP', config: {} })).toContain('Add the button (words and link)');
    expect(problems({ kind: 'HELP', config: { buttonLabel: 'Chat with us', buttonUrl: 'https://wa.me/919999999999' } })).toEqual([]);
  });
});
