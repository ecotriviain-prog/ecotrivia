import { AdminCategory, AdminGuide, GuideInput, guidePath, guideWordCount } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, FormError, Heading, IconButton, Loader, Modal, StatusMessage, Text } from '@/components';
import { adminCategoriesApi, adminGuidesApi } from '@/services';
import { PageHeader, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Cell, Count, Muted, NameText, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { GuideForm } from './components/guide-form';

type Editing = null | 'new' | AdminGuide;

const bySort = (a: AdminCategory, b: AdminCategory) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);
const dateText = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Plant care guides: articles at /guides/<slug> that answer shoppers' questions and link to products. */
export function GuidesAdminPage() {
  const [items, setItems] = useState<AdminGuide[]>();
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      const [guides, cats] = await Promise.all([adminGuidesApi.list(), adminCategoriesApi.list()]);
      setItems(guides);
      setCategories(cats);
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Every category in tree order with its level (0 = top), for "Filed under". */
  const ordered = useMemo(() => {
    const out: { category: AdminCategory; depth: number }[] = [];
    const walk = (list: AdminCategory[], depth: number) =>
      list.forEach((c) => {
        out.push({ category: c, depth });
        walk(categories.filter((k) => k.parentId === c.id).sort(bySort), depth + 1);
      });
    walk(categories.filter((c) => !c.parentId).sort(bySort), 0);
    return out;
  }, [categories]);
  const nameOf = (id: string | null) => categories.find((c) => c.id === id)?.name;

  const handleSubmit = async (input: GuideInput) => {
    if (editing === 'new') await adminGuidesApi.create(input);
    else if (editing) await adminGuidesApi.update(editing.id, input);
    setEditing(null);
    await load();
  };

  const remove = async (g: AdminGuide) => {
    if (!window.confirm(`Delete the guide “${g.title}”? This can't be undone. To take it off the store for now, unpublish it instead.`)) return;
    setBusyId(g.id);
    setActionError(undefined);
    try {
      await adminGuidesApi.remove(g.id);
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  const published = (items ?? []).filter((g) => g.isPublished).length;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Plant care guides</Heading>
          <Text tone="secondary">
            Articles on the store at /guides that answer what shoppers search for, such as “how to repot a plant”, and
            recommend your products. Only published guides appear on the store and in the sitemap.
          </Text>
        </div>
        <Button startIcon="plus" onClick={() => setEditing('new')}>New guide</Button>
      </PageHeader>

      {!!items?.length && (
        <Toolbar>
          <Stats>
            <Stat><strong>{items.length}</strong> guides</Stat>
            <Stat><strong>{published}</strong> published</Stat>
            <Stat><strong>{items.length - published}</strong> drafts</Stat>
          </Stats>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load guides">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && (
        <StatusMessage icon="sprout" title="No guides yet">
          Write one about a question shoppers often ask, e.g. “How to care for a snake plant”, and recommend the products it needs.
        </StatusMessage>
      )}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Guide</Th>
                <Th $width="180px">Filed under</Th>
                <Th $width="100px" $align="center">Words</Th>
                <Th $width="110px" $align="center">Products</Th>
                <Th $width="150px">Status</Th>
                <Th $width="150px" $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((g) => (
                <Tr key={g.id} $dimmed={!g.isPublished} aria-busy={busyId === g.id}>
                  <Td data-wide>
                    <NameText>
                      <strong>{g.title}</strong>
                      <small>{guidePath(g.slug)}</small>
                    </NameText>
                  </Td>
                  <Td><Muted>{nameOf(g.categoryId) ?? '—'}</Muted></Td>
                  <Td $align="center"><Cell $align="center">{guideWordCount(g.body)}</Cell></Td>
                  <Td $align="center">
                    <Cell $align="center"><Count $zero={g.products.length === 0}>{g.products.length}</Count></Cell>
                  </Td>
                  <Td>
                    {g.isPublished
                      ? <Badge $tone="primary">Published {g.publishedAt ? dateText(g.publishedAt) : ''}</Badge>
                      : <Badge $tone="neutral">Draft</Badge>}
                  </Td>
                  <Td $align="right" data-keep>
                    <Cell $align="right" $nowrap>
                      {g.isPublished && (
                        <IconButton icon="external" aria-label={`Open ${g.title} on the store`}
                          onClick={() => window.open(guidePath(g.slug), '_blank', 'noopener')} />
                      )}
                      <IconButton icon="edit" aria-label={`Edit ${g.title}`} onClick={() => setEditing(g)} disabled={!!busyId} />
                      <IconButton icon="trash" aria-label={`Delete ${g.title}`} onClick={() => remove(g)} disabled={!!busyId} />
                    </Cell>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="guide-form-title" size="lg">
        {editing && (
          <GuideForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing}
            categories={ordered} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
        )}
      </Modal>
    </Wrapper>
  );
}
