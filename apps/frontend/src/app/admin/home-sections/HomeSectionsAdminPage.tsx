import {
  AdminHomeSection,
  HOME_PRODUCT_SOURCE_LABEL,
  HOME_SECTION_PAGES,
  HOME_SECTION_SPECS,
  HOME_SECTION_TONE_LABEL,
  HomeSectionInput,
  HomeSectionPage,
  homeSectionPageLabel,
  PRODUCT_TYPE_SPECS,
} from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Button, FormError, Heading, IconButton, Loader, Modal, StatusMessage, Switch, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { adminHomeSectionsApi } from '@/services';
import { Cell, Muted, OrderButtons, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { HeaderActions, PageHeader, SegmentButton, Segmented, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { SectionForm } from './components/section-form';
import { Fixed, Name, Thumbs } from './HomeSectionsAdminPage.style';

type Editing = null | { mode: 'new' } | { mode: 'edit'; section: AdminHomeSection };

/** One line about what the section holds. */
function summary(s: AdminHomeSection): string {
  const spec = HOME_SECTION_SPECS[s.kind];
  if (s.kind === 'PRODUCTS') return `${HOME_PRODUCT_SOURCE_LABEL[s.config.source ?? 'FEATURED']} · up to ${s.config.limit ?? 8}`;
  if (s.kind === 'HELP') return `Button: ${s.config.buttonLabel ?? ''} → ${s.config.buttonUrl ?? ''}`;
  if (s.kind === 'COMPARISON') return `${s.config.columns?.join(' vs ')} · ${s.items.length} rows`;
  if (s.kind === 'BANNERS') return s.config.layout === 'WIDE' ? 'One wide banner' : `${s.items.length} tiles`;
  const n = s.items.length;
  return `${n} ${(spec.itemLabel ?? 'item').toLowerCase()}${n === 1 ? '' : 's'}`;
}

/** /admin/home-sections: ordered sections for the home page (below the hero) and for each product type's pages. */
export function HomeSectionsAdminPage() {
  const [params, setParams] = useSearchParams();
  const asked = params.get('page') as HomeSectionPage | null;
  const page: HomeSectionPage = asked && HOME_SECTION_PAGES.includes(asked) ? asked : 'HOME';
  const [all, setAll] = useState<AdminHomeSection[]>();
  const items = all?.filter((s) => s.page === page);
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  useEffect(() => {
    document.title = 'Page sections | Admin';
  }, []);

  const load = useCallback(async () => {
    try {
      setAll(await adminHomeSectionsApi.list());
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

  const handleSubmit = async (input: HomeSectionInput) => {
    if (editing?.mode === 'new') await adminHomeSectionsApi.create(input);
    else if (editing?.mode === 'edit') await adminHomeSectionsApi.update(editing.section.id, input);
    setEditing(null);
    await load();
  };

  const move = (index: number, delta: -1 | 1) => {
    if (!items) return;
    const ids = items.map((s) => s.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(items[index].id, () => adminHomeSectionsApi.reorder(page, ids));
  };

  const remove = (s: AdminHomeSection) => {
    const name = s.title ?? HOME_SECTION_SPECS[s.kind].label;
    if (window.confirm(`Delete the section “${name}”? Its pictures are deleted too. This can't be undone.`)) {
      run(s.id, () => adminHomeSectionsApi.remove(s.id));
    }
  };

  const live = items?.filter((s) => s.isActive).length ?? 0;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Page sections</Heading>
          <Text tone="secondary">
            Build the home page below the banners, and the extra sections each kind of product page shows: product rows,
            picture cards, comparison tables, tips and more, in the order shown here. Only sections switched on appear,
            and only with what you enter.
          </Text>
        </div>
        <HeaderActions>
          {page === 'HOME' && <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.home, '_blank')}>View store</Button>}
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new' })}>Add section</Button>
        </HeaderActions>
      </PageHeader>

      <Segmented role="group" aria-label="Which page">
        {HOME_SECTION_PAGES.map((p) => {
          const n = all?.filter((s) => s.page === p).length ?? 0;
          return (
            <SegmentButton key={p} type="button" aria-pressed={p === page}
              onClick={() => setParams(p === 'HOME' ? {} : { page: p }, { replace: true })}>
              {homeSectionPageLabel(p)}{n > 0 && ` (${n})`}
            </SegmentButton>
          );
        })}
      </Segmented>

      {page === 'HOME' ? (
        <Fixed>
          <strong>Always at the top:</strong> hero banners, then the promise strip (from Store settings), then the category
          circles. <strong>Always at the bottom:</strong> the newsletter and footer.
        </Fixed>
      ) : page === 'CORPORATE' ? (
        <Fixed>
          Shown on every product with <strong>bulk pricing</strong> (corporate gifts), after the call-back form and in place of
          its type’s own sections. Use it for what buyers of bulk gifts want to see: past corporate orders, how branding works,
          your process.
        </Fixed>
      ) : page === 'GIFTING' ? (
        <Fixed>
          Shown on the <strong>Gifting</strong> collection page, below its products. Products appear there when their category is
          Gifting or when “Also show in” includes Gifting (in the product editor). Use it for gift notes, how gifts are packed, questions.
        </Fixed>
      ) : page === 'SERVICES' ? (
        <Fixed>
          The whole <strong>Garden services</strong> page (/garden-services) below its heading. Until you add a section, it says
          services are coming soon. Add what you really offer: services, how it works, questions, and a call-back form with your
          cities and services (requests arrive in Enquiries).
        </Fixed>
      ) : (
        <Fixed>
          Shown on every <strong>{PRODUCT_TYPE_SPECS[page].label.toLowerCase()}</strong> product page, below the product’s own
          details and above “You may also like”. Use it for what is the same on every {PRODUCT_TYPE_SPECS[page].label.toLowerCase()}:
          a care tip, how you pack, a comparison table. A product’s type comes from its category.
        </Fixed>
      )}

      {items && items.length > 0 && (
        <Toolbar>
          <Stats>
            <Stat><strong>{items.length}</strong> sections</Stat>
            <Stat><strong>{live}</strong> on the store</Stat>
          </Stats>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load the home page sections">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && (
        <StatusMessage icon="list" title="No sections yet">
          {page === 'HOME'
            ? 'Add a product row, banners or picture cards to fill the home page.'
            : `Nothing extra shows on ${homeSectionPageLabel(page).toLowerCase()} yet. Add a tip, a photo with text or a comparison table.`}
        </StatusMessage>
      )}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th $width="80px">Order</Th>
                <Th>Section</Th>
                <Th $width="190px">Background</Th>
                <Th $width="96px">On store</Th>
                <Th $align="right" $width="110px">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((s, i) => {
                const label = s.title ?? HOME_SECTION_SPECS[s.kind].label;
                const thumbs = s.items.map((x) => x.image?.variants[0]?.url).filter(Boolean).slice(0, 4);
                return (
                  <Tr key={s.id} $dimmed={!s.isActive} aria-busy={busyId === s.id}>
                    <Td data-label="Order">
                      <OrderButtons>
                        <IconButton icon="chevronUp" size="sm" aria-label={`Move “${label}” up`} disabled={i === 0 || !!busyId} onClick={() => move(i, -1)} />
                        <IconButton icon="chevronDown" size="sm" aria-label={`Move “${label}” down`} disabled={i === items.length - 1 || !!busyId} onClick={() => move(i, 1)} />
                      </OrderButtons>
                    </Td>
                    <Td>
                      <Name>
                        <Badge $tone="secondary">{HOME_SECTION_SPECS[s.kind].label}</Badge>
                        <strong>{s.title ?? <Muted>No heading</Muted>}</strong>
                        <Muted>{summary(s)}</Muted>
                        {thumbs.length > 0 && <Thumbs>{thumbs.map((u) => <img key={u} src={u} alt="" loading="lazy" />)}</Thumbs>}
                      </Name>
                    </Td>
                    <Td><Muted>{HOME_SECTION_TONE_LABEL[s.tone]}</Muted></Td>
                    <Td>
                      <Cell $nowrap>
                        <Switch checked={s.isActive} aria-label={s.isActive ? `Hide “${label}”` : `Show “${label}”`} disabled={busyId === s.id}
                          onChange={(on) => run(s.id, () => adminHomeSectionsApi.setActive(s.id, on))} />
                      </Cell>
                    </Td>
                    <Td $align="right">
                      <Cell $align="right" $nowrap>
                        <IconButton icon="edit" aria-label={`Edit “${label}”`} onClick={() => setEditing({ mode: 'edit', section: s })} disabled={!!busyId} />
                        <IconButton icon="trash" aria-label={`Delete “${label}”`} onClick={() => remove(s)} disabled={!!busyId} />
                      </Cell>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="section-form-title" size="lg">
        {editing && (
          <SectionForm
            key={editing.mode === 'edit' ? editing.section.id : 'new'}
            initial={editing.mode === 'edit' ? editing.section : undefined}
            page={page}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
