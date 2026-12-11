import type { Category } from '@ecotrivia/shared-utility';
import { srcSetOf } from '../product-image';
import { useQuery } from '@/hooks/useQuery';
import { PATHS } from '@/router/paths';
import { categoriesApi } from '@/services';
import { Band, Circle, List, Tile } from './CategoryBand.style';

interface Props {
  /** 'band' (default): white-ringed circles on the green band under the hero.
   *  'light': smaller circles on the page background, for the top of the phone home page. */
  tone?: 'band' | 'light';
  /** Which circles to show; default: the top-level categories. */
  items?: Category[];
  /** The category being looked at: its circle is marked as the current page. */
  activeSlug?: string;
  /** Screen-reader name of the row. */
  label?: string;
}

/**
 * Round category shortcuts. Swipes sideways when they don't all fit.
 * Each shows the category's photo (the admin's own, or one of its products'); the emoji only without one.
 */
export function CategoryBand({ tone = 'band', items, activeSlug, label = 'Shop by category' }: Props) {
  const { data: categories } = useQuery('categories', categoriesApi.list);
  const top = items ?? categories?.filter((c) => !c.parentId) ?? [];
  if (!top.length) return null;
  return (
    <Band aria-label={label} $tone={tone}>
      <List>
        {top.map((c) => (
          <li key={c.id}>
            <Tile to={PATHS.category(c.slug)} $tone={tone} aria-current={c.slug === activeSlug ? 'page' : undefined}>
              <Circle aria-hidden $tone={tone}>
                {c.image?.length ? (
                  <img
                    src={c.image[0].url}
                    srcSet={srcSetOf(c.image)}
                    sizes={tone === 'light' ? '64px' : '(max-width: 600px) 68px, 96px'}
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
