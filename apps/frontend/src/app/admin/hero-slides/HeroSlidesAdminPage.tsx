import type { AdminHeroSlide, HeroSlide, HeroSlideInput, HeroSlideStatus, MediaVariant } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  BadgeTone,
  Button,
  FormError,
  Heading,
  HeroCarousel,
  IconButton,
  Loader,
  Modal,
  StatusMessage,
  Switch,
  Text,
} from '@/components';
import { PATHS } from '@/router/paths';
import { adminHeroSlidesApi } from '@/services';
import { formatShort } from '../announcements/utils/dates';
import { Cell, LinkText, Muted, OrderButtons, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { HeaderActions, PageHeader, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { HeroSlideForm } from './components/hero-slide-form';
import { Details, PreviewCard, PreviewEmpty, Thumbs } from './HeroSlidesAdminPage.style';

const STATUS: Record<HeroSlideStatus, { label: string; tone: BadgeTone }> = {
  LIVE: { label: 'Live', tone: 'primary' },
  SCHEDULED: { label: 'Scheduled', tone: 'secondary' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
  OFF: { label: 'Off', tone: 'error' },
};

type Editing = null | { mode: 'new' } | { mode: 'edit'; slide: AdminHeroSlide };

/** Smallest stored size: enough for a thumbnail. */
const thumb = (variants: MediaVariant[]) => variants[0]?.url;

const toStoreSlide = (s: AdminHeroSlide): HeroSlide => ({
  id: s.id,
  altText: s.altText,
  linkUrl: s.linkUrl,
  desktop: s.desktopImage.variants,
  mobile: s.mobileImage.variants,
});

export function HeroSlidesAdminPage() {
  const [items, setItems] = useState<AdminHeroSlide[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      setItems(await adminHeroSlidesApi.list());
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id);
    setActionError(undefined);
    try {
      await action();
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  const handleSubmit = async (input: HeroSlideInput) => {
    if (editing?.mode === 'new') await adminHeroSlidesApi.create(input);
    else if (editing?.mode === 'edit') await adminHeroSlidesApi.update(editing.slide.id, input);
    setEditing(null);
    await load();
  };

  const move = (index: number, delta: -1 | 1) => {
    if (!items) return;
    const ids = items.map((s) => s.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(items[index].id, () => adminHeroSlidesApi.reorder(ids));
  };

  const remove = (s: AdminHeroSlide) => {
    if (window.confirm(`Delete the banner “${s.altText}”? Its images are deleted too. This can't be undone.`)) {
      run(s.id, () => adminHeroSlidesApi.remove(s.id));
    }
  };

  const live = items?.filter((s) => s.status === 'LIVE') ?? [];

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Hero banners</Heading>
          <Text tone="secondary">
            The big sliding banners at the top of the home page. Each one has a wide image for computers and a tall one
            for phones. Customers only see banners marked Live.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.home, '_blank')}>View store</Button>
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new' })}>New banner</Button>
        </HeaderActions>
      </PageHeader>

      {items && (
        <PreviewCard aria-label="Live preview">
          <Text variant="labelMd" tone="muted">What customers see now (computer view)</Text>
          {live.length ? (
            <HeroCarousel slides={live.map(toStoreSlide)} label="Preview of live banners" />
          ) : (
            <PreviewEmpty>No banner is live, so the home page shows the standard welcome section.</PreviewEmpty>
          )}
        </PreviewCard>
      )}

      {items && items.length > 0 && (
        <Toolbar>
          <Stats>
            <Stat><strong>{items.length}</strong> banners</Stat>
            <Stat><strong>{live.length}</strong> live</Stat>
            {items.length > live.length && <Stat><strong>{items.length - live.length}</strong> not showing</Stat>}
          </Stats>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load banners">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && (
        <StatusMessage icon="image" title="No banners yet">
          Add one to replace the standard welcome section on the home page.
        </StatusMessage>
      )}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th $width="80px">Order</Th>
                <Th $width="280px">Banner (computer · phone)</Th>
                <Th>Details</Th>
                <Th $width="170px">Status</Th>
                <Th $width="96px">On store</Th>
                <Th $align="right" $width="110px">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((s, i) => (
                <Tr key={s.id} $dimmed={s.status !== 'LIVE'} aria-busy={busyId === s.id}>
                  <Td data-label="Order">
                    <OrderButtons>
                      <IconButton icon="chevronUp" size="sm" aria-label={`Move banner ${i + 1} up`} disabled={i === 0 || !!busyId} onClick={() => move(i, -1)} />
                      <IconButton icon="chevronDown" size="sm" aria-label={`Move banner ${i + 1} down`} disabled={i === items.length - 1 || !!busyId} onClick={() => move(i, 1)} />
                    </OrderButtons>
                  </Td>
                  <Td>
                    <Thumbs>
                      <img src={thumb(s.desktopImage.variants)} alt="" loading="lazy" />
                      <img src={thumb(s.mobileImage.variants)} alt="" loading="lazy" />
                    </Thumbs>
                  </Td>
                  <Td>
                    <Details>
                      <strong>{s.altText}</strong>
                      {s.linkUrl ? <LinkText title={s.linkUrl}>→ {s.linkUrl}</LinkText> : <Muted>Not clickable</Muted>}
                    </Details>
                  </Td>
                  <Td>
                    <Cell>
                      <Badge $tone={STATUS[s.status].tone}>{STATUS[s.status].label}</Badge>
                      {(s.startsAt || s.endsAt) && (
                        <Muted>
                          {s.startsAt && `From ${formatShort(s.startsAt)}`}
                          {s.startsAt && s.endsAt && <br />}
                          {s.endsAt && `Until ${formatShort(s.endsAt)}`}
                        </Muted>
                      )}
                    </Cell>
                  </Td>
                  <Td>
                    <Cell $nowrap>
                      <Switch
                        checked={s.isActive}
                        aria-label={s.isActive ? `Hide banner ${i + 1}` : `Show banner ${i + 1}`}
                        disabled={busyId === s.id}
                        onChange={(isActive) => run(s.id, () => adminHeroSlidesApi.update(s.id, { isActive }))}
                      />
                    </Cell>
                  </Td>
                  <Td $align="right">
                    <Cell $align="right" $nowrap>
                      <IconButton icon="edit" aria-label={`Edit banner ${i + 1}`} onClick={() => setEditing({ mode: 'edit', slide: s })} disabled={!!busyId} />
                      <IconButton icon="trash" aria-label={`Delete banner ${i + 1}`} onClick={() => remove(s)} disabled={!!busyId} />
                    </Cell>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="hero-form-title" size="lg">
        {editing && (
          <HeroSlideForm
            key={editing.mode === 'edit' ? editing.slide.id : 'new'}
            initial={editing.mode === 'edit' ? editing.slide : undefined}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
