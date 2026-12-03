import type { AdminCategory, CategoryInput } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, FormError, Heading, IconButton, Loader, Modal, SearchInput, StatusMessage, Switch, Text } from '@/components';
import { invalidateNavMenu } from '@/hooks/useNavMenu';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi } from '@/services';
import { HeaderActions, PageHeader, SearchBox, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import {
  Branch,
  Cell,
  Count,
  EmptyRow,
  Glyph,
  Muted,
  NameCell,
  NameText,
  OrderButtons,
  Table,
  TableWrap,
  Td,
  Th,
  Tr,
} from '../shared/AdminTable.style';
import { CategoryForm } from './components/category-form';

type Editing = null | { mode: 'new'; parentId: string | null } | { mode: 'edit'; category: AdminCategory };

const bySort = (a: AdminCategory, b: AdminCategory) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);

export function CategoriesAdminPage() {
  const [items, setItems] = useState<AdminCategory[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await adminCategoriesApi.list());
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
      invalidateNavMenu();
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  const tops = useMemo(() => (items ?? []).filter((c) => !c.parentId).sort(bySort), [items]);
  const childrenOf = (id: string) => (items ?? []).filter((c) => c.parentId === id).sort(bySort);
  const nameOf = (id: string | null) => items?.find((c) => c.id === id)?.name;

  const handleSubmit = async (input: CategoryInput) => {
    if (editing?.mode === 'new') await adminCategoriesApi.create(input);
    else if (editing?.mode === 'edit') await adminCategoriesApi.update(editing.category.id, input);
    setEditing(null);
    invalidateNavMenu();
    await load();
  };

  const move = (siblings: AdminCategory[], index: number, delta: -1 | 1) => {
    const ids = siblings.map((c) => c.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(siblings[index].id, () => adminCategoriesApi.reorder(siblings[index].parentId, ids));
  };

  const remove = (c: AdminCategory) => {
    if (window.confirm(`Delete “${c.name}”? This can't be undone.`)) run(c.id, () => adminCategoriesApi.remove(c.id));
  };

  // Search keeps a parent row when one of its subcategories matches, so the tree still reads right.
  const q = query.trim().toLowerCase();
  const matches = (c: AdminCategory) => !q || c.name.toLowerCase().includes(q) || c.slug.includes(q);

  const stats = {
    top: tops.length,
    sub: (items ?? []).filter((c) => c.parentId).length,
    hidden: (items ?? []).filter((c) => !c.isActive).length,
    products: (items ?? []).reduce((n, c) => n + c.productCount, 0),
  };

  const row = (c: AdminCategory, siblings: AdminCategory[], i: number, depth: number, parentHidden: boolean, first: boolean) => {
    const hidden = !c.isActive || parentHidden;
    return (
      <Tr key={c.id} $depth={depth} $dimmed={hidden} $group={first && depth === 0 && i > 0} aria-busy={busyId === c.id}>
        <Td data-label="Order">
          <OrderButtons>
            <IconButton icon="chevronUp" size="sm" aria-label={`Move ${c.name} up`} disabled={i === 0 || !!busyId || !!q} onClick={() => move(siblings, i, -1)} />
            <IconButton icon="chevronDown" size="sm" aria-label={`Move ${c.name} down`} disabled={i === siblings.length - 1 || !!busyId || !!q} onClick={() => move(siblings, i, 1)} />
          </OrderButtons>
        </Td>
        <Td data-wide>
          <NameCell $depth={depth}>
            {depth > 0 && <Branch aria-hidden>↳</Branch>}
            <Glyph $small={depth > 0} aria-hidden>{c.icon}</Glyph>
            <NameText>
              <strong>{c.name}</strong>
              <small>/shop?category={c.slug}</small>
            </NameText>
          </NameCell>
        </Td>
        <Td data-label="Type">
          <Cell $nowrap>
            {depth === 0 ? (
              <Badge $tone="primary">Category</Badge>
            ) : (
              <>
                <Badge $tone="secondary">Subcategory</Badge>
                <Muted>of {nameOf(c.parentId)}</Muted>
              </>
            )}
          </Cell>
        </Td>
        <Td data-label="Products" $align="center">
          <Cell $align="center">
            <Count $zero={c.productCount === 0}>{c.productCount}</Count>
          </Cell>
        </Td>
        <Td data-label="On store" data-keep>
          <Cell $nowrap>
            <Switch
              checked={c.isActive}
              aria-label={c.isActive ? `Hide ${c.name}` : `Show ${c.name}`}
              disabled={busyId === c.id}
              onChange={(isActive) => run(c.id, () => adminCategoriesApi.update(c.id, { isActive }))}
            />
            {c.isActive && parentHidden && <Muted>Parent is off</Muted>}
          </Cell>
        </Td>
        <Td data-label="Actions" data-keep $align="right">
          <Cell $align="right" $nowrap>
            {depth === 0 && (
              <Button
                size="sm"
                variant="ghost"
                startIcon="plus"
                title="Add a subcategory"
                aria-label={`Add a subcategory to ${c.name}`}
                onClick={() => setEditing({ mode: 'new', parentId: c.id })}
                disabled={!!busyId}
              >
                Sub
              </Button>
            )}
            <IconButton icon="edit" aria-label={`Edit ${c.name}`} onClick={() => setEditing({ mode: 'edit', category: c })} disabled={!!busyId} />
            <IconButton icon="trash" aria-label={`Delete ${c.name}`} onClick={() => remove(c)} disabled={!!busyId} />
          </Cell>
        </Td>
      </Tr>
    );
  };

  const rows = tops.flatMap((c, i) => {
    const kids = childrenOf(c.id);
    const visibleKids = kids.filter(matches);
    if (!matches(c) && visibleKids.length === 0) return [];
    return [
      row(c, tops, i, 0, false, true),
      ...(q ? visibleKids : kids).map((k) => row(k, kids, kids.indexOf(k), 1, !c.isActive, false)),
    ];
  });

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Categories</Heading>
          <Text tone="secondary">
            Groups of products for the shop page. A category can have subcategories (one level). Turning one off hides it
            from the store; its products stay.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="external" onClick={() => window.open(PATHS.shop, '_blank')}>View shop</Button>
          <Button startIcon="plus" onClick={() => setEditing({ mode: 'new', parentId: null })}>New category</Button>
        </HeaderActions>
      </PageHeader>

      {items && (
        <Toolbar>
          <Stats>
            <Stat><strong>{stats.top}</strong> categories</Stat>
            <Stat><strong>{stats.sub}</strong> subcategories</Stat>
            <Stat><strong>{stats.products}</strong> products</Stat>
            {stats.hidden > 0 && <Stat><strong>{stats.hidden}</strong> hidden</Stat>}
          </Stats>
          <SearchBox>
            <SearchInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a category" aria-label="Find a category" />
          </SearchBox>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load categories">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && <StatusMessage icon="shapes" title="No categories yet">Add one to start organising products.</StatusMessage>}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th $width="88px">Order</Th>
                <Th>Category</Th>
                <Th>Type</Th>
                <Th $align="center" $width="96px">Products</Th>
                <Th $width="96px">On store</Th>
                <Th $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? rows : (
                <tr><EmptyRow colSpan={6}>No category matches “{query}”.</EmptyRow></tr>
              )}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="category-form-title" size="md">
        {editing && (
          <CategoryForm
            key={editing.mode === 'edit' ? editing.category.id : `new-${editing.parentId}`}
            initial={editing.mode === 'edit' ? editing.category : undefined}
            parentId={editing.mode === 'new' ? editing.parentId : null}
            parents={tops}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
