import type { NavMenuNode } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { menuApi } from '@/services';

let cache: Promise<NavMenuNode[]> | undefined;

/** Loads once per page load and is shared by the desktop menu and the mobile drawer. */
const loadMenu = () => {
  cache ??= menuApi.tree().catch((err) => {
    cache = undefined; // retry next time
    throw err;
  });
  return cache;
};

/** Call after an admin edit so the store shows the new menu without a reload. */
export const invalidateNavMenu = () => {
  cache = undefined;
};

/** The header menu tree; `undefined` while loading, `[]` if it couldn't load. */
export function useNavMenu(): NavMenuNode[] | undefined {
  const [menu, setMenu] = useState<NavMenuNode[]>();
  useEffect(() => {
    let active = true;
    loadMenu()
      .then((m) => active && setMenu(m))
      .catch(() => active && setMenu([]));
    return () => {
      active = false;
    };
  }, []);
  return menu;
}
