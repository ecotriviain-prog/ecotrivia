import { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: ReactNode;
}

/** A store path opens in the app; an https:// address opens in a new tab; mailto:/tel: as usual. */
export function SmartLink({ to, children, ...rest }: Props) {
  if (to.startsWith('/')) return <Link to={to} {...rest}>{children}</Link>;
  const external = to.startsWith('https://');
  return (
    <a href={to} {...(external && { target: '_blank', rel: 'noopener noreferrer' })} {...rest}>
      {children}
    </a>
  );
}
