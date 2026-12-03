import type { NavMenuNode } from '@ecotrivia/shared-utility';
import { FocusEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Container } from '../container';
import { Icon } from '../icon';
import { isHrefActive, isNodeActive, MenuLink } from './menuLinks';
import {
  Column,
  ColumnHeading,
  ColumnLinks,
  Columns,
  Flyout,
  FlyoutItem,
  Item,
  List,
  ListLabel,
  ListLink,
  MegaGrid,
  Nav,
  Panel,
  Promo,
  PromoCta,
  PromoEyebrow,
  PromoTitle,
  Toggle,
  TopButton,
  TopLink,
  TopRow,
} from './MainMenu.style';

const OPEN_DELAY = 110;
const CLOSE_DELAY = 160;

/**
 * Columns (mega dropdown) when a child is a plain heading grouping links; otherwise a
 * list, where a child with links of its own opens them in a side flyout.
 */
const isMega = (node: NavMenuNode) => node.children.some((c) => !c.href && c.children.length > 0);

/** Width a flyout needs; when the screen has less room on the right it opens to the left. */
const FLYOUT_ROOM = 240;

function ListDropdown({ links }: { links: NavMenuNode[] }) {
  const location = useLocation();
  const place = (el: HTMLLIElement) => {
    el.dataset.flip = String(el.getBoundingClientRect().right + FLYOUT_ROOM > window.innerWidth);
  };

  const link = (n: NavMenuNode, flyout = false) =>
    n.href ? (
      <ListLink
        as={MenuLink}
        href={n.href}
        $highlight={n.isHighlighted}
        $flyout={flyout}
        aria-current={isHrefActive(n.href, location) ? 'page' : undefined}
      >
        <span>
          {n.emoji && <span aria-hidden>{n.emoji} </span>}
          {n.label}
        </span>
        {flyout && <Icon name="chevronRight" size={16} />}
      </ListLink>
    ) : (
      <ListLabel $flyout={flyout} tabIndex={0}>
        {n.label}
        {flyout && <Icon name="chevronRight" size={16} />}
      </ListLabel>
    );

  return (
    <ColumnLinks>
      {links.map((n) =>
        n.children.length ? (
          <FlyoutItem key={n.id} onMouseEnter={(e) => place(e.currentTarget)} onFocus={(e) => place(e.currentTarget)}>
            {link(n, true)}
            <Flyout aria-label={n.label}>
              {n.children.map((k) => <li key={k.id}>{link(k)}</li>)}
            </Flyout>
          </FlyoutItem>
        ) : (
          <li key={n.id}>{link(n)}</li>
        ),
      )}
    </ColumnLinks>
  );
}

/**
 * Desktop header menu. Hover (with a short delay, so passing over doesn't flicker),
 * click or keyboard opens a dropdown; Esc, leaving, or navigating closes it.
 */
export function MainMenu({ items }: { items: NavMenuNode[] }) {
  const location = useLocation();
  const [openId, setOpenId] = useState<string | null>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => setOpenId(null), [location.pathname, location.search]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const schedule = (id: string | null, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenId(id), delay);
  };

  const toggle = (id: string) => {
    window.clearTimeout(timer.current);
    setOpenId((cur) => (cur === id ? null : id));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLLIElement>, id: string) => {
    if (e.key === 'Escape' && openId === id) {
      setOpenId(null);
      e.currentTarget.querySelector<HTMLElement>('[aria-expanded]')?.focus();
    }
  };

  /** Close when keyboard focus leaves the item and its dropdown. */
  const onBlur = (e: FocusEvent<HTMLLIElement>, id: string) => {
    if (openId === id && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpenId(null);
  };

  return (
    <Nav aria-label="Main">
      <List>
        {items.map((item) => {
          const hasKids = item.children.length > 0;
          const open = openId === item.id;
          const mega = isMega(item);
          const panelId = `menu-panel-${item.id}`;
          const active = isNodeActive(item, location);
          const label = (
            <>
              {item.emoji && <span aria-hidden>{item.emoji}</span>}
              {item.label}
            </>
          );

          return (
            <Item
              key={item.id}
              $mega={mega}
              onMouseEnter={() => hasKids && schedule(item.id, openId ? 0 : OPEN_DELAY)}
              onMouseLeave={() => hasKids && schedule(null, CLOSE_DELAY)}
              onKeyDown={(e) => onKeyDown(e, item.id)}
              onBlur={(e) => onBlur(e, item.id)}
            >
              <TopRow $active={active || open} $highlight={item.isHighlighted}>
                {item.href ? (
                  <TopLink as={MenuLink} href={item.href} aria-current={isHrefActive(item.href, location) ? 'page' : undefined}>
                    {label}
                  </TopLink>
                ) : (
                  <TopButton type="button" aria-expanded={open} aria-controls={panelId} onClick={() => toggle(item.id)}>
                    {label}
                    <Icon name="chevronDown" size={16} />
                  </TopButton>
                )}
                {item.href && hasKids && (
                  <Toggle
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    aria-label={`${item.label} menu`}
                    onClick={() => toggle(item.id)}
                  >
                    <Icon name="chevronDown" size={16} />
                  </Toggle>
                )}
              </TopRow>

              {hasKids && (
                <Panel id={panelId} $open={open} $mega={mega} onMouseEnter={() => window.clearTimeout(timer.current)}>
                  {mega ? (
                    <Container>
                      <MegaGrid $withPromo={!!item.href}>
                      <Columns>
                        {item.children.map((col) => (
                          <Column key={col.id}>
                            <ColumnHeading>
                              {col.href ? <MenuLink href={col.href}>{col.label}</MenuLink> : col.label}
                            </ColumnHeading>
                            {col.children.length > 0 && (
                              <ColumnLinks>
                                {col.children.map((link) => (
                                  <li key={link.id}>
                                    {link.href && (
                                      <ListLink
                                        as={MenuLink}
                                        href={link.href}
                                        $highlight={link.isHighlighted}
                                        aria-current={isHrefActive(link.href, location) ? 'page' : undefined}
                                      >
                                        {link.emoji && <span aria-hidden>{link.emoji} </span>}
                                        {link.label}
                                      </ListLink>
                                    )}
                                  </li>
                                ))}
                              </ColumnLinks>
                            )}
                          </Column>
                        ))}
                      </Columns>
                      {item.href && (
                        <Promo as={MenuLink} href={item.href}>
                          <PromoEyebrow>Explore</PromoEyebrow>
                          <PromoTitle>
                            {item.emoji && <span aria-hidden>{item.emoji} </span>}
                            {item.label}
                          </PromoTitle>
                          <PromoCta>
                            Shop all <Icon name="arrowRight" size={16} />
                          </PromoCta>
                        </Promo>
                      )}
                      </MegaGrid>
                    </Container>
                  ) : (
                    <ListDropdown links={item.children} />
                  )}
                </Panel>
              )}
            </Item>
          );
        })}
      </List>
    </Nav>
  );
}
