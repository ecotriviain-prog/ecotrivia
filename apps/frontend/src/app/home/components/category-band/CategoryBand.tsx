import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { categoriesApi } from '@/services';
import { Band, Circle, List, Tile } from './CategoryBand.style';

/** Round category shortcuts on a green band, under the hero. Swipes sideways on phones. */
export function CategoryBand() {
  const { data: categories } = useQuery('categories', categoriesApi.list);
  const top = categories?.filter((c) => !c.parentId) ?? [];
  if (!top.length) return null;
  return (
    <Band aria-label="Shop by category">
      <List>
        {top.map((c) => (
          <li key={c.id}>
            <Tile to={PATHS.category(c.slug)}>
              <Circle aria-hidden>{c.icon}</Circle>
              <span>{c.name}</span>
            </Tile>
          </li>
        ))}
      </List>
    </Band>
  );
}
