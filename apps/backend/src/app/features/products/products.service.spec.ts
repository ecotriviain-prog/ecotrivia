import { CategoriesService } from '../categories/categories.service';
import { ProductsService } from './products.service';

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(() => {
    service = new ProductsService(new CategoriesService());
  });

  it('filters by category slug', () => {
    const { items } = service.findAll({ category: 'garden-tools' });
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((p) => p.categoryId === 'cat-tools')).toBe(true);
  });

  it('sorts by price ascending', () => {
    const { items } = service.findAll({ sort: 'price-asc', pageSize: 100 });
    const prices = items.map((p) => p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  it('paginates results', () => {
    const { items, total, page } = service.findAll({ page: 2, pageSize: 5 });
    expect(page).toBe(2);
    expect(items).toHaveLength(5);
    expect(total).toBeGreaterThan(5);
  });

  it('throws for an unknown slug', () => {
    expect(() => service.findBySlug('nope')).toThrow('not found');
  });
});
