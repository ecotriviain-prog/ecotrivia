import type { NavMenuNode } from '@ecotrivia/shared-utility';
import { menuApi } from '@/services';
import { invalidateQueries, useQuery } from './useQuery';

const KEY = 'nav-menu';

/** Call after an admin edit so the store shows the new menu without a reload. */
export const invalidateNavMenu = () => invalidateQueries(KEY);

/**
 * The header menu tree, shared by the desktop menu and the mobile drawer;
 * `undefined` while loading, `[]` if it couldn't load.
 */
export function useNavMenu(): NavMenuNode[] | undefined {
  const { data, error } = useQuery(KEY, menuApi.tree);
  return data ?? (error ? [] : undefined);
}
