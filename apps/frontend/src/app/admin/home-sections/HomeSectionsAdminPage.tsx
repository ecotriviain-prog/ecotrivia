import {
  AdminHomeSection,
  HOME_PRODUCT_SOURCE_LABEL,
  HOME_SECTION_SPECS,
  HOME_SECTION_TONE_LABEL,
  HomeSectionInput,
} from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, FormError, Heading, IconButton, Loader, Modal, StatusMessage, Switch, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { adminHomeSectionsApi } from '@/services';
import { Cell, Muted, OrderButtons, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { HeaderActions, PageHeader, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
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

/** /admin/home-sections: build the home page below the hero from ordered sections. */
export function HomeSectionsAdminPage() {
  const [items, setItems] = useState<AdminHomeSection[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  useEffect(() => {
    document.title = 'Home page | Admin';
  }, []);

  const load = useCallback(async () => {
    try {
      setItems(await adminHomeSectionsApi.list());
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
    run(items[index].id, () => adminHomeSectionsApi.reorder(ids));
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
          <Heading level={1} variant="headlineLg">Home page</Heading>
          <Text tone="secondary">
            Build the home page below the banners: product rows, offers, picture cards, reviews and more, in the order
            shown here. Only sections switched on appear, and only with what you enter.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.home, '_blank')}>View store</Button>
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new' })}>Add section</Button>
        </HeaderActions>
      </PageHeader>

      <Fixed>
        <strong>Always at the top:</strong> hero banners, then the promise strip (from Store settings), then the category
        circles. <strong>Always at the bottom:</strong> the newsletter and footer.
      </Fixed>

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
          Add a product row, banners or picture cards to fill the home page.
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
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
