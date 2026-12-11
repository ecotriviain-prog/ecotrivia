import type { NavMenuNode } from '@ecotrivia/shared-utility';
import { ReactNode, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { BrandLogo } from '../brand-logo';
import { Icon, type IconName } from '../icon';
import { IconButton } from '../icon-button';
import { isHrefActive, isNodeActive, MenuLink } from '../main-menu';
import {
  Backdrop,
  Body,
  Expand,
  Footer,
  Group,
  GroupTitle,
  Head,
  Panel,
  Row,
  RowLabel,
  SubLink,
  SubList,
  Sections,
  ExtraLinks,
} from './MenuDrawer.style';

export interface DrawerExtraLink {
  to: string;
  label: string;
  icon: IconName;
}

interface Props {
  open: boolean;
  onClose: () => void;
  items: NavMenuNode[] | undefined;
  /** Account actions shown under the menu. */
  footer?: ReactNode;
  /** Store pages outside the admin menu (e.g. the 3D store), listed under it. */
  extraLinks?: DrawerExtraLink[];
}

/** Phone / tablet menu: slides in from the left, sections expand in place. */
export function MenuDrawer({ open, onClose, items, footer, extraLinks }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const location = useLocation();
  const [expanded, setExpanded] = useState<string | null>(null);
  useDialogFocus(panelRef, open, onClose, { initialFocus: 'panel' });

  const toggle = (id: string) => setExpanded((cur) => (cur === id ? null : id));

  const label = (n: NavMenuNode) => (
    <>
      {n.emoji && <span aria-hidden>{n.emoji}</span>}
      {n.label}
    </>
  );

  return createPortal(
    <Backdrop $open={open} onMouseDown={(e) => e.target === e.currentTarget && onClose()} aria-hidden={!open}>
      <Panel ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} $open={open}>
        <Head>
          <BrandLogo height={40} />
          <h2 id={titleId} className="visually-hidden">Menu</h2>
          <IconButton icon="close" aria-label="Close menu" onClick={onClose} />
        </Head>

        <Body>
          <Sections aria-label="Main">
            {items?.map((item) => {
              const hasKids = item.children.length > 0;
              const isOpen = expanded === item.id;
              const sectionId = `drawer-section-${item.id}`;
              return (
                <li key={item.id}>
                  <Row $active={isNodeActive(item, location)} $highlight={item.isHighlighted}>
                    {item.href ? (
                      <RowLabel as={MenuLink} href={item.href} onClick={onClose}>
                        {label(item)}
                      </RowLabel>
                    ) : (
                      <RowLabel as="button" type="button" onClick={() => toggle(item.id)} aria-expanded={isOpen} aria-controls={sectionId}>
                        {label(item)}
                      </RowLabel>
                    )}
                    {hasKids && (
                      <Expand
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={sectionId}
                        aria-label={`${isOpen ? 'Hide' : 'Show'} ${item.label}`}
                        onClick={() => toggle(item.id)}
                      >
                        <Icon name="chevronDown" size={20} />
                      </Expand>
                    )}
                  </Row>

                  {hasKids && (
                    <SubList id={sectionId} $open={isOpen}>
                      <div>
                        {item.children.map((child) =>
                          child.children.length > 0 ? (
                            <Group key={child.id}>
                              <GroupTitle>
                                {child.href ? (
                                  <MenuLink href={child.href} onClick={onClose}>{child.label}</MenuLink>
                                ) : (
                                  child.label
                                )}
                              </GroupTitle>
                              {child.children.map((link) =>
                                link.href ? (
                                  <SubLink
                                    key={link.id}
                                    as={MenuLink}
                                    href={link.href}
                                    onClick={onClose}
                                    tabIndex={isOpen ? 0 : -1}
                                    $highlight={link.isHighlighted}
                                    aria-current={isHrefActive(link.href, location) ? 'page' : undefined}
                                  >
                                    {label(link)}
                                  </SubLink>
                                ) : null,
                              )}
                            </Group>
                          ) : child.href ? (
                            <SubLink
                              key={child.id}
                              as={MenuLink}
                              href={child.href}
                              onClick={onClose}
                              tabIndex={isOpen ? 0 : -1}
                              $highlight={child.isHighlighted}
                              aria-current={isHrefActive(child.href, location) ? 'page' : undefined}
                            >
                              {label(child)}
                            </SubLink>
                          ) : null,
                        )}
                      </div>
                    </SubList>
                  )}
                </li>
              );
            })}
          </Sections>

          {!!extraLinks?.length && (
            <ExtraLinks aria-label="More">
              {extraLinks.map((l) => (
                <li key={l.to}>
                  <Row $active={location.pathname === l.to} $highlight={false}>
                    <RowLabel as={Link} to={l.to} onClick={onClose}>
                      <Icon name={l.icon} size={20} />
                      {l.label}
                    </RowLabel>
                  </Row>
                </li>
              ))}
            </ExtraLinks>
          )}
        </Body>

        {footer && <Footer>{footer}</Footer>}
      </Panel>
    </Backdrop>,
    document.body,
  );
}
