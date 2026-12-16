import { AdminOrderList, formatPrice, ORDER_STATUS_LABEL, OrderStatus } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Heading, Icon, IconButton, Loader, SearchInput, StatusMessage, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { adminOrdersApi } from '@/services';
import { Cell, EmptyRow, Muted, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { PageHeader, SearchBox, SegmentButton, Segmented, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { formatWhen, PAYMENT_LABEL, REFUND_LABEL, REFUND_TONE, STATUS_TONE } from './orderFormat';
import { Count, Customer, GiftTag, Money, NeedsRefund, OrderId, Pager, PaymentCell, ReturnsLink } from './OrdersAdminPage.style';

const PAGE_SIZE = 20;
const FILTERS: (OrderStatus | '')[] = ['', 'PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

/** /admin/orders: newest first, filter by status, search by order number, name, email or phone. */
export function OrdersAdminPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const search = params.get('q') ?? '';
  const status = (params.get('status') ?? '') as OrderStatus | '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const attention = params.get('refund') === 'attention';

  const [data, setData] = useState<AdminOrderList>();
  const [error, setError] = useState<string>();
  const [typed, setTyped] = useState(search);

  const update = useCallback(
    (patch: Record<string, string | undefined>) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        if (!('page' in patch)) next.delete('page');
        return next;
      }, { replace: true }),
    [setParams],
  );

  useEffect(() => {
    if (typed.trim() === search) return;
    const t = setTimeout(() => update({ q: typed.trim() || undefined }), 300);
    return () => clearTimeout(t);
  }, [typed, search, update]);

  useEffect(() => {
    let live = true;
    adminOrdersApi
      .list({ search: search || undefined, status: status || undefined, refund: attention ? 'attention' : undefined, page, pageSize: PAGE_SIZE })
      .then((d) => live && (setData(d), setError(undefined)))
      .catch((err: Error) => live && setError(err.message));
    return () => {
      live = false;
    };
  }, [search, status, attention, page]);

  const all = data ? Object.values(data.counts).reduce((n, c) => n + c, 0) : 0;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Orders</Heading>
          <Text tone="secondary">New orders first. Open one to mark it paid, shipped or delivered, or to cancel it (the stock goes back and online payments are refunded).</Text>
        </div>
      </PageHeader>

      <Toolbar>
        <Segmented role="group" aria-label="Status">
          {FILTERS.map((f) => (
            <SegmentButton key={f || 'all'} type="button" aria-pressed={status === f} onClick={() => update({ status: f || undefined })}>
              {f ? ORDER_STATUS_LABEL[f] : 'All'}
              {data && <Count>{f ? data.counts[f] : all}</Count>}
            </SegmentButton>
          ))}
        </Segmented>
        {data && (data.needsRefund > 0 || attention) && (
          <NeedsRefund type="button" aria-pressed={attention} onClick={() => update({ refund: attention ? undefined : 'attention' })}>
            <Icon name="returns" size={16} /> Needs refund <Count>{data.needsRefund}</Count>
          </NeedsRefund>
        )}
        {data && (
          <ReturnsLink to={PATHS.adminReturns} $waiting={data.returnsWaiting > 0}>
            <Icon name="returns" size={16} /> Returns
            {data.returnsWaiting > 0 && <Count>{data.returnsWaiting} waiting</Count>}
          </ReturnsLink>
        )}
        <SearchBox>
          <SearchInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Order no., name, email or phone" aria-label="Search orders" />
        </SearchBox>
      </Toolbar>

      {error && <StatusMessage tone="error" title="Couldn't load orders">{error}</StatusMessage>}
      {!data && !error && <Loader />}
      {data && all === 0 && !search && (
        <StatusMessage icon="package" title="No orders yet">Orders appear here as soon as shoppers check out.</StatusMessage>
      )}

      {data && (all > 0 || search) && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th $width="190px">Order</Th>
                <Th>Customer</Th>
                <Th $width="90px" $align="center">Items</Th>
                <Th $width="120px" $align="right">Total</Th>
                <Th $width="160px">Payment</Th>
                <Th $width="120px">Status</Th>
                <Th $width="70px" $align="right"><span className="visually-hidden">Open</span></Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && <tr><EmptyRow colSpan={7}>No orders match.</EmptyRow></tr>}
              {data.items.map((o) => (
                <Tr key={o.id} $dimmed={o.status === 'CANCELLED'}>
                  <Td data-keep>
                    <OrderId>
                      <Link to={PATHS.adminOrder(o.id)}>{o.id}</Link>
                      <small>{formatWhen(o.createdAt)}</small>
                      {o.isGift && <GiftTag><Icon name="gift" size={14} /> Gift</GiftTag>}
                    </OrderId>
                  </Td>
                  <Td>
                    <Customer>
                      <strong>{o.customerName || o.email}</strong>
                      <small>{[o.phone, o.city].filter(Boolean).join(' · ')}</small>
                      <small>{o.email}</small>
                    </Customer>
                  </Td>
                  <Td $align="center"><Muted>{o.itemCount}</Muted></Td>
                  <Td $align="right"><Money>{formatPrice(o.total)}</Money></Td>
                  <Td>
                    <PaymentCell>
                      <Muted>{PAYMENT_LABEL[o.paymentMethod]}</Muted>
                      {o.refund && <Badge $tone={REFUND_TONE[o.refund]}>{REFUND_LABEL[o.refund]}</Badge>}
                    </PaymentCell>
                  </Td>
                  <Td data-keep><Badge $tone={STATUS_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Badge></Td>
                  <Td $align="right" data-keep>
                    <Cell $align="right">
                      <IconButton icon="chevronRight" aria-label={`Open order ${o.id}`} onClick={() => navigate(PATHS.adminOrder(o.id))} />
                    </Cell>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}

      {data && totalPages > 1 && (
        <Pager aria-label="Pages">
          <IconButton icon="chevronLeft" aria-label="Previous page" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} />
          <span>Page {page} of {totalPages}</span>
          <IconButton icon="chevronRight" aria-label="Next page" disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })} />
        </Pager>
      )}
    </Wrapper>
  );
}
