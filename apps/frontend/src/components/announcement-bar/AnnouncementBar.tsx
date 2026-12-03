import type { Announcement } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { announcementsApi } from '@/services';
import { Bar, ExternalItemLink, Item, ItemLink, Track, Viewport } from './AnnouncementBar.style';

/** Seconds each message takes to scroll past; keeps the speed the same however many there are. */
const SECONDS_PER_ITEM = 7;

/** Storefront bar: loads live announcements and renders nothing if there are none. */
export function AnnouncementBar() {
  const [items, setItems] = useState<Announcement[]>([]);

  useEffect(() => {
    let active = true;
    announcementsApi
      .listActive()
      .then((data) => active && setItems(data))
      .catch(() => active && setItems([])); // the bar is optional — never break the page
    return () => {
      active = false;
    };
  }, []);

  return <AnnouncementTicker items={items} />;
}

/**
 * Presentational scrolling strip. Used by the storefront bar and by the admin live preview.
 * The list is rendered twice and the track slides by half its width, so the loop is seamless.
 */
export function AnnouncementTicker({ items }: { items: Announcement[] }) {
  if (items.length === 0) return null;

  // Short lists are repeated so one copy is always wider than the screen.
  const copy = Array.from({ length: Math.ceil(6 / items.length) }, () => items).flat();

  return (
    <Bar aria-label="Store announcements">
      <Viewport>
        <Track $duration={copy.length * SECONDS_PER_ITEM}>
          {[0, 1].map((pass) =>
            copy.map((a, i) => (
              <AnnouncementItem key={`${pass}-${i}-${a.id}`} announcement={a} hidden={pass === 1 || i >= items.length} />
            )),
          )}
        </Track>
      </Viewport>
    </Bar>
  );
}

function AnnouncementItem({ announcement: a, hidden }: { announcement: Announcement; hidden: boolean }) {
  const content = (
    <>
      {a.emoji && <span aria-hidden>{a.emoji}</span>}
      {a.message}
    </>
  );
  // Repeats are for the visual loop only: hide them from screen readers and the tab order.
  const a11y = hidden ? { 'aria-hidden': true, tabIndex: -1 } : {};

  if (!a.linkUrl) return <Item {...a11y}>{content}</Item>;
  return a.linkUrl.startsWith('/') ? (
    <ItemLink to={a.linkUrl} {...a11y}>{content}</ItemLink>
  ) : (
    <ExternalItemLink href={a.linkUrl} target="_blank" rel="noopener noreferrer" {...a11y}>{content}</ExternalItemLink>
  );
}
