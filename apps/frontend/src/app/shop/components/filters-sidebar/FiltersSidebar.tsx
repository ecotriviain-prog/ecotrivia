import type { Category } from '@ecotrivia/shared-utility';
import { Aside, Option, Title } from './FiltersSidebar.style';

interface Props {
  categories: Category[];
  active?: string;
  onSelect: (slug?: string) => void;
}

export function FiltersSidebar({ categories, active, onSelect }: Props) {
  return (
    <Aside aria-label="Filter by category">
      <Title>Categories</Title>
      <Option $active={!active} aria-pressed={!active} onClick={() => onSelect(undefined)}>
        All products
      </Option>
      {categories.map((c) => (
        <Option key={c.id} $active={active === c.slug} aria-pressed={active === c.slug} onClick={() => onSelect(c.slug)}>
          <span aria-hidden>{c.icon}</span>
          {c.name}
        </Option>
      ))}
    </Aside>
  );
}
