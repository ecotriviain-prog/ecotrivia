import { AdminSizeGuide, SizeGuideInput } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Button, FormError, Heading, IconButton, Loader, Modal, StatusMessage, Text } from '@/components';
import { adminSizeGuidesApi } from '@/services';
import { PageHeader, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Cell, Count, Muted, NameText, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { SizeGuideForm } from './components/size-guide-form';

type Editing = null | 'new' | AdminSizeGuide;

export function SizeGuidesAdminPage() {
  const [items, setItems] = useState<AdminSizeGuide[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      setItems(await adminSizeGuidesApi.list());
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSubmit = async (input: SizeGuideInput) => {
    if (editing === 'new') await adminSizeGuidesApi.create(input);
    else if (editing) await adminSizeGuidesApi.update(editing.id, input);
    setEditing(null);
    await load();
  };

  const remove = async (g: AdminSizeGuide) => {
    if (!window.confirm(`Delete the size guide “${g.name}”? This can't be undone.`)) return;
    setBusyId(g.id);
    setActionError(undefined);
    try {
      await adminSizeGuidesApi.remove(g.id);
      await load();
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusyId(undefined);
    }
  };

  const used = (items ?? []).filter((g) => g.productCount > 0).length;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Size guides</Heading>
          <Text tone="secondary">
            Size charts shoppers open from a “Size guide” link on product pages. Make one per kind of product (plants, pots…)
            and pick it in each product’s “Options, price and stock”. Editing a chart updates every product using it.
          </Text>
        </div>
        <Button startIcon="plus" onClick={() => setEditing('new')}>New size guide</Button>
      </PageHeader>

      {!!items?.length && (
        <Toolbar>
          <Stats>
            <Stat><strong>{items.length}</strong> size guides</Stat>
            <Stat><strong>{used}</strong> in use</Stat>
          </Stats>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load size guides">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && (
        <StatusMessage icon="ruler" title="No size guides yet">
          Make one, e.g. “Plant sizes” with Size, Plant height and Pot width, then pick it on your products.
        </StatusMessage>
      )}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Size guide</Th>
                <Th>Columns</Th>
                <Th $width="110px" $align="center">Rows</Th>
                <Th $width="130px" $align="center">Products</Th>
                <Th $width="110px" $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((g) => (
                <Tr key={g.id} aria-busy={busyId === g.id}>
                  <Td data-wide>
                    <NameText>
                      <strong>{g.name}</strong>
                      <small>{g.rows.map((r) => r[0]).join(' · ')}</small>
                    </NameText>
                  </Td>
                  <Td><Muted>{g.columns.join(' · ')}</Muted></Td>
                  <Td $align="center"><Cell $align="center">{g.rows.length}</Cell></Td>
                  <Td $align="center">
                    <Cell $align="center">
                      <Count $zero={g.productCount === 0} title={g.productCount ? `Find them under Products` : 'Not on any product yet'}>{g.productCount}</Count>
                    </Cell>
                  </Td>
                  <Td $align="right" data-keep>
                    <Cell $align="right" $nowrap>
                      <IconButton icon="edit" aria-label={`Edit ${g.name}`} onClick={() => setEditing(g)} disabled={!!busyId} />
                      <IconButton icon="trash" aria-label={`Delete ${g.name}`} title={g.productCount ? 'Used by products: pick another on them first' : undefined}
                        onClick={() => remove(g)} disabled={!!busyId} />
                    </Cell>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="size-guide-form-title" size="lg">
        {editing && (
          <SizeGuideForm key={editing === 'new' ? 'new' : editing.id} initial={editing === 'new' ? undefined : editing}
            onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
        )}
      </Modal>
    </Wrapper>
  );
}
