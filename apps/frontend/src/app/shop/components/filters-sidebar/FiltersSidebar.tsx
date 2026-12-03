import type { Category } from '@ecotrivia/shared-utility';
import { Aside, Option, Title } from './FiltersSidebar.style';

interface Props {
  categories: Category[];
  active?: string;
  onSelect: (slug?: string) => void;
}

/** Top-level categories; a category's subcategories appear under it once it (or one of them) is picked. */
export function FiltersSidebar({ categories, active, onSelect }: Props) {
  const tops = categories.filter((c) => !c.parentId);
  const childrenOf = (id: string) => categories.filter((c) => c.parentId === id);
  const activeCat = categories.find((c) => c.slug === active);
  const openParent = activeCat?.parentId ?? activeCat?.id;

  const option = (c: Category, sub = false) => (
    <Option
      key={c.id}
      $active={active === c.slug}
      $sub={sub}
      aria-pressed={active === c.slug}
      onClick={() => onSelect(c.slug)}
    >
      {!sub && <span aria-hidden>{c.icon}</span>}
      {c.name}
    </Option>
  );

  return (
    <Aside aria-label="Filter by category">
      <Title>Categories</Title>
      <Option $active={!active} aria-pressed={!active} onClick={() => onSelect(undefined)}>
        All products
      </Option>
      {tops.map((c) => [option(c), ...(openParent === c.id ? childrenOf(c.id).map((k) => option(k, true)) : [])])}
    </Aside>
  );
}
