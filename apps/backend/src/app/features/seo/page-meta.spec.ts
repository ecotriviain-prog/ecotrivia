import { collectionMeta, productMeta } from '@ecotrivia/shared-utility';

/** The shared title wording (page-meta.ts), as the server and the app both use it. */
describe('search words in page titles', () => {
  const product = { slug: 'star-ceramic-pot', name: 'Star Ceramic Pot', price: 499, maxPrice: 499, description: 'A pot.' };

  it('adds the category phrase to a product title', () => {
    expect(productMeta({ ...product, searchPhrase: 'Ceramic Pots for Plants' }).title)
      .toBe('Star Ceramic Pot – Ceramic Pots for Plants at ₹499 | EcoTrivia');
  });

  it('skips a phrase the name already says, and keeps the plain wording without one', () => {
    expect(productMeta({ ...product, name: 'Flower Seeds Combo', searchPhrase: 'flower seeds' }).title)
      .toBe('Flower Seeds Combo – Buy Online at ₹499 | EcoTrivia');
    expect(productMeta(product).title).toBe('Star Ceramic Pot – Buy Online at ₹499 | EcoTrivia');
  });

  it('uses a hand-written title with the price', () => {
    expect(productMeta({ ...product, maxPrice: 899, searchTitle: 'Star Ceramic Pot – Glossy Planter for Indoor Plants', searchPhrase: 'x' }).title)
      .toBe('Star Ceramic Pot – Glossy Planter for Indoor Plants – from ₹499 | EcoTrivia');
  });

  it('titles a collection by its search phrase, else its name', () => {
    const category = { slug: 'ceramic-pots', name: 'Ceramic Pots' };
    expect(collectionMeta({ category: { ...category, searchPhrase: 'Ceramic Pots for Plants' } }).title).toBe('Ceramic Pots for Plants | Shop Online at EcoTrivia');
    expect(collectionMeta({ category, page: 2 }).title).toBe('Ceramic Pots – Page 2 | Shop Online at EcoTrivia');
  });
});
