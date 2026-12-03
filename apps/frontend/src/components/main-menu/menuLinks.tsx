import type { NavMenuNode } from '@ecotrivia/shared-utility';
import { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, Location } from 'react-router-dom';

export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** True when the page shows this link: same path, and every query param in the link matches. */
export function isHrefActive(href: string | undefined, location: Pick<Location, 'pathname' | 'search'>): boolean {
  if (!href || isExternal(href)) return false;
  const url = new URL(href, 'http://x');
  if (url.pathname !== location.pathname) return false;
  const current = new URLSearchParams(location.search);
  const wanted = [...url.searchParams.entries()];
  // "/shop" alone is only active on the unfiltered shop page.
  if (wanted.length === 0) return ![...current.keys()].some((k) => ['category', 'search', 'sale'].includes(k));
  return wanted.every(([k, v]) => current.get(k) === v);
}

/** Active if the node or anything under it is the current page. */
export const isNodeActive = (node: NavMenuNode, location: Pick<Location, 'pathname' | 'search'>): boolean =>
  isHrefActive(node.href, location) || node.children.some((c) => isNodeActive(c, location));

type MenuLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; children: ReactNode };

/** Router link for our pages, new tab for outside sites. */
export function MenuLink({ href, children, ...rest }: MenuLinkProps) {
  if (isExternal(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} {...rest}>
      {children}
    </Link>
  );
}
