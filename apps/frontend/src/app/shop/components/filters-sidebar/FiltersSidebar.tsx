import type { Category } from '@ecotrivia/shared-utility';
import type { ReactElement } from 'react';
import { Aside, Option, Title } from './FiltersSidebar.style';

interface Props {
  categories: Category[];
  active?: string;
  onSelect: (slug?: string) => void;
}

/**
 * Top-level categories. Picking one opens its subcategories under it, and picking a
 * subcategory opens the next level (e.g. Plant Care › Garden Decor › Pebbles).
 */
export function FiltersSidebar({ categories, active, onSelect }: Props) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const childrenOf = (id?: string) => categories.filter((c) => c.parentId === id);

  // The picked category and everything above it stay open.
  const open = new Set<string>();
  for (let c = categories.find((x) => x.slug === active); c; c = c.parentId ? byId.get(c.parentId) : undefined) {
    open.add(c.id);
  }

  const branch = (c: Category, level: number): ReactElement[] => [
    <Option
      key={c.id}
      $active={active === c.slug}
      $level={level}
      aria-pressed={active === c.slug}
      onClick={() => onSelect(c.slug)}
    >
      {level === 0 && <span aria-hidden>{c.icon}</span>}
      {c.name}
    </Option>,
    ...(open.has(c.id) ? childrenOf(c.id).flatMap((k) => branch(k, level + 1)) : []),
  ];

  return (
    <Aside aria-label="Filter by category">
      <Title>Categories</Title>
      <Option $active={!active} $level={0} aria-pressed={!active} onClick={() => onSelect(undefined)}>
        All products
      </Option>
      {childrenOf(undefined).flatMap((c) => branch(c, 0))}
    </Aside>
  );
}
