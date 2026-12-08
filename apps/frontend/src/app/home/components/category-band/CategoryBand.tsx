import { srcSetOf } from '@/components';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { categoriesApi } from '@/services';
import { Band, Circle, List, Tile } from './CategoryBand.style';

/**
 * Round category shortcuts on a green band, under the hero. Swipes sideways on phones.
 * Each shows the category's photo (the admin's own, or one of its products'); the emoji only without one.
 */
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
              <Circle aria-hidden>
                {c.image?.length ? (
                  <img
                    src={c.image[0].url}
                    srcSet={srcSetOf(c.image)}
                    sizes="(max-width: 600px) 68px, 96px"
                    width={96}
                    height={96}
                    alt=""
                    decoding="async"
                  />
                ) : c.icon}
              </Circle>
              <span>{c.name}</span>
            </Tile>
          </li>
        ))}
      </List>
    </Band>
  );
}
