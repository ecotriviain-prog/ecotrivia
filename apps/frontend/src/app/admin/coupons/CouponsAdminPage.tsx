import { AdminCoupon, CouponInput, couponLabel, formatPrice, todayInIndia } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, FormError, Heading, IconButton, Loader, Modal, StatusMessage, Switch, Text } from '@/components';
import { adminCouponsApi } from '@/services';
import { PageHeader, Stat, Stats, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Cell, Count, Muted, NameText, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { CouponForm } from './components/coupon-form';
import { CodeText } from './CouponsAdminPage.style';

type Editing = null | 'new' | AdminCoupon;

const toInput = (c: AdminCoupon): CouponInput => ({
  code: c.code,
  kind: c.kind,
  value: c.value,
  minOrder: c.minOrder ?? null,
  expiresOn: c.expiresOn ?? null,
  isActive: c.isActive,
  showOnStore: c.showOnStore,
  note: c.note ?? null,
});

/** "31 Dec 2026" from YYYY-MM-DD. */
const formatDay = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function CouponsAdminPage() {
  const [items, setItems] = useState<AdminCoupon[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      setItems(await adminCouponsApi.list());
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

  const handleSubmit = async (input: CouponInput) => {
    if (editing === 'new') await adminCouponsApi.create(input);
    else if (editing) await adminCouponsApi.update(editing.id, input);
    setEditing(null);
    await load();
  };

  const remove = (c: AdminCoupon) => {
    if (window.confirm(`Delete the code ${c.code}? This can't be undone.`)) run(c.id, () => adminCouponsApi.remove(c.id));
  };

  const today = todayInIndia();
  const expired = (c: AdminCoupon) => !!c.expiresOn && c.expiresOn < today;
  const working = (items ?? []).filter((c) => c.isActive && !expired(c)).length;
  const totalUses = (items ?? []).reduce((n, c) => n + c.uses, 0);

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Coupons</Heading>
          <Text tone="secondary">
            Discount codes shoppers type at checkout. A code takes money off the items, never the delivery fee.
            Codes that orders used can’t be deleted (they stay on those orders); switch them off instead.
          </Text>
        </div>
        <Button startIcon="plus" onClick={() => setEditing('new')}>New coupon</Button>
      </PageHeader>

      {!!items?.length && (
        <Toolbar>
          <Stats>
            <Stat><strong>{working}</strong> working now</Stat>
            <Stat><strong>{items.length}</strong> in all</Stat>
            <Stat><strong>{totalUses}</strong> orders used a code</Stat>
          </Stats>
        </Toolbar>
      )}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load coupons">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && (
        <StatusMessage icon="tag" title="No coupons yet">
          Make a code like WELCOME10 to give shoppers a discount at checkout.
        </StatusMessage>
      )}

      {!!items?.length && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Code</Th>
                <Th $width="130px">Discount</Th>
                <Th $width="140px">Minimum order</Th>
                <Th $width="150px">Last valid day</Th>
                <Th $align="center" $width="90px">Used</Th>
                <Th $width="110px">Works</Th>
                <Th $width="130px" title="Listed under “Offers for you” on product pages">On product pages</Th>
                <Th $align="right" $width="110px">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <Tr key={c.id} $dimmed={!c.isActive || expired(c)} aria-busy={busyId === c.id}>
                  <Td data-wide>
                    <NameText>
                      <CodeText>{c.code}</CodeText>
                      {c.note && <small>{c.note}</small>}
                    </NameText>
                  </Td>
                  <Td data-label="Discount"><Cell><strong>{couponLabel(c)}</strong></Cell></Td>
                  <Td data-label="Minimum order"><Cell>{c.minOrder ? formatPrice(c.minOrder) : <Muted>None</Muted>}</Cell></Td>
                  <Td data-label="Last valid day">
                    <Cell>
                      {c.expiresOn ? formatDay(c.expiresOn) : <Muted>No end</Muted>}
                      {expired(c) && <Badge $tone="neutral">Expired</Badge>}
                    </Cell>
                  </Td>
                  <Td data-label="Used" $align="center">
                    <Cell $align="center"><Count $zero={c.uses === 0}>{c.uses}</Count></Cell>
                  </Td>
                  <Td data-label="Works" data-keep>
                    <Cell $nowrap>
                      <Switch
                        checked={c.isActive}
                        aria-label={c.isActive ? `Switch off ${c.code}` : `Switch on ${c.code}`}
                        disabled={busyId === c.id}
                        onChange={(isActive) => run(c.id, () => adminCouponsApi.update(c.id, { ...toInput(c), isActive }))}
                      />
                    </Cell>
                  </Td>
                  <Td data-label="On product pages" data-keep>
                    <Cell $nowrap>
                      <Switch
                        checked={c.showOnStore}
                        aria-label={c.showOnStore ? `Hide ${c.code} from product pages` : `Show ${c.code} on product pages`}
                        disabled={busyId === c.id}
                        onChange={(showOnStore) => run(c.id, () => adminCouponsApi.update(c.id, { ...toInput(c), showOnStore }))}
                      />
                    </Cell>
                  </Td>
                  <Td data-label="Actions" data-keep $align="right">
                    <Cell $align="right" $nowrap>
                      <IconButton icon="edit" aria-label={`Edit ${c.code}`} onClick={() => setEditing(c)} disabled={!!busyId} />
                      <IconButton
                        icon="trash"
                        aria-label={`Delete ${c.code}`}
                        title={c.uses ? 'Used by orders: switch it off instead' : undefined}
                        onClick={() => remove(c)}
                        disabled={!!busyId}
                      />
                    </Cell>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} labelledBy="coupon-form-title" size="md">
        {editing && (
          <CouponForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? undefined : editing}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </Wrapper>
  );
}
