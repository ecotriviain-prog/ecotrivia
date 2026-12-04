import { AdminCategory, CATEGORY_MAX_DEPTH, CategoryInput, effectiveProductType, PRODUCT_TYPE_SPECS } from '@ecotrivia/shared-utility';
import { ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, FormError, Heading, Icon, IconButton, Loader, Modal, SearchInput, StatusMessage, Switch, Text } from '@/components';
import { invalidateNavMenu } from '@/hooks/useNavMenu';
import { PATHS } from '@/router/paths';
import { adminCategoriesApi } from '@/services';
import { HeaderActions, PageHeader, SearchBox, Stat, Stats, Toolbar, ToolbarEnd, Wrapper } from '../shared/AdminUi.style';
import { useExpanded } from '../shared/useExpanded';
import {
  Branch,
  Cell,
  Count,
  EmptyRow,
  ExpandButton,
  ExpandSpacer,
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
  const expanded = useExpanded();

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
  const inheritedType = (c: AdminCategory) => effectiveProductType(c.parentId, items ?? []);

  /** Every category in tree order with its level (0 = top), for the parent picker. */
  const ordered = useMemo(() => {
    const out: { category: AdminCategory; depth: number }[] = [];
    const walk = (list: AdminCategory[], depth: number) =>
      list.forEach((c) => {
        out.push({ category: c, depth });
        walk((items ?? []).filter((k) => k.parentId === c.id).sort(bySort), depth + 1);
      });
    walk(tops, 0);
    return out;
  }, [items, tops]);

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
    const kids = childrenOf(c.id).length;
    const open = !!q || expanded.isOpen(c.id);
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
            {kids > 0 ? (
              <ExpandButton
                type="button"
                aria-expanded={open}
                aria-label={`${open ? 'Close' : 'Open'} ${c.name}`}
                title={open ? 'Close' : `Show its ${kids} subcategories`}
                onClick={() => expanded.toggle(c.id)}
                disabled={!!q}
              >
                <Icon name="chevronDown" size={18} />
              </ExpandButton>
            ) : (
              <ExpandSpacer aria-hidden />
            )}
            <Glyph $small={depth > 0} aria-hidden>{c.icon}</Glyph>
            <NameText>
              <strong>{c.name}</strong>
              <small title={`/shop?category=${c.slug}`}>
                {c.slug}
                {kids > 0 && ` · ${kids} inside`}
              </small>
            </NameText>
          </NameCell>
        </Td>
        <Td data-label="Type">
          <Cell>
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
        <Td data-label="Product details">
          <Cell>
            {c.productType ? (
              <strong>{PRODUCT_TYPE_SPECS[c.productType].label}</strong>
            ) : (
              <Muted>{inheritedType(c) ? `${PRODUCT_TYPE_SPECS[inheritedType(c)!].label} · from parent` : 'Chosen per product'}</Muted>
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
            {depth < CATEGORY_MAX_DEPTH - 1 && (
              <Button
                size="sm"
                variant="ghost"
                startIcon="plus"
                title="Add a subcategory"
                aria-label={`Add a subcategory to ${c.name}`}
                onClick={() => {
                  expanded.reveal(c.id);
                  setEditing({ mode: 'new', parentId: c.id });
                }}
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

  // A row stays when it or anything below it matches the search, so the tree still reads right.
  const keeps = (c: AdminCategory): boolean => matches(c) || childrenOf(c.id).some(keeps);
  const branch = (siblings: AdminCategory[], depth: number, parentHidden: boolean): ReactElement[] =>
    siblings.flatMap((c, i) =>
      keeps(c)
        ? [
            row(c, siblings, i, depth, parentHidden, true),
            ...(q || expanded.isOpen(c.id) ? branch(childrenOf(c.id), depth + 1, parentHidden || !c.isActive) : []),
          ]
        : [],
    );
  const rows = branch(tops, 0, false);
  const parentIds = (items ?? []).filter((c) => childrenOf(c.id).length).map((c) => c.id);

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Categories</Heading>
          <Text tone="secondary">
            Groups of products for the shop page, up to three levels deep (e.g. Plant Care › Garden Decor › Pebbles).
            Turning one off hides it and everything inside it from the store; its products stay.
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
          <ToolbarEnd>
            <Button size="sm" variant="ghost" startIcon="chevronDown" onClick={() => expanded.expandAll(parentIds)} disabled={!!q}>Expand all</Button>
            <Button size="sm" variant="ghost" startIcon="chevronUp" onClick={expanded.collapseAll} disabled={!!q || expanded.openCount === 0}>Collapse all</Button>
            <SearchBox>
              <SearchInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a category" aria-label="Find a category" />
            </SearchBox>
          </ToolbarEnd>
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
                <Th $width="200px">Level</Th>
                <Th $width="170px">Product details</Th>
                <Th $align="center" $width="96px">Products</Th>
                <Th $width="96px">On store</Th>
                <Th $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? rows : (
                <tr><EmptyRow colSpan={7}>No category matches “{query}”.</EmptyRow></tr>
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
            parents={ordered}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
