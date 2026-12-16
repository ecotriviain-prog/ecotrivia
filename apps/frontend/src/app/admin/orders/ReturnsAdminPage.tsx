import { AdminReturnList, formatPrice, RETURN_STATUS_LABEL, returnReason, ReturnGroup } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Heading, Icon, IconButton, Loader, SearchInput, StatusMessage, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { adminReturnsApi } from '@/services';
import { Cell, EmptyRow, Muted, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { PageHeader, SearchBox, SegmentButton, Segmented, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { formatWhen, RETURN_TONE } from './orderFormat';
import { Count, Customer, OrderId, Pager } from './OrdersAdminPage.style';
import { BackLink, Kind } from './ReturnsAdminPage.style';

const PAGE_SIZE = 20;
const TABS: { id: ReturnGroup | ''; label: string }[] = [
  { id: 'waiting', label: 'Waiting' },
  { id: 'open', label: 'In progress' },
  { id: 'done', label: 'Done' },
  { id: 'closed', label: 'Rejected or withdrawn' },
  { id: '', label: 'All' },
];

/** Where a request is looked at and acted on: its order's page, scrolled to it. */
const reviewLink = (orderId: string, id: string) => `${PATHS.adminOrder(orderId)}#return-${id}`;

/** /admin/orders/returns: return requests and damage reports, waiting ones first by default. */
export function ReturnsAdminPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const search = params.get('q') ?? '';
  const group = (params.has('group') ? params.get('group') : 'waiting') as ReturnGroup | '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  const [data, setData] = useState<AdminReturnList>();
  const [error, setError] = useState<string>();
  const [typed, setTyped] = useState(search);

  const update = useCallback(
    (patch: Record<string, string | undefined>) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => (v !== undefined ? next.set(k, v) : next.delete(k)));
        if (!('page' in patch)) next.delete('page');
        return next;
      }, { replace: true }),
    [setParams],
  );

  useEffect(() => {
    document.title = 'Returns | Orders';
  }, []);

  useEffect(() => {
    if (typed.trim() === search) return;
    const t = setTimeout(() => update({ q: typed.trim() || undefined }), 300);
    return () => clearTimeout(t);
  }, [typed, search, update]);

  useEffect(() => {
    let live = true;
    adminReturnsApi
      .list({ search: search || undefined, group: group || undefined, page, pageSize: PAGE_SIZE })
      .then((d) => live && (setData(d), setError(undefined)))
      .catch((err: Error) => live && setError(err.message));
    return () => {
      live = false;
    };
  }, [search, group, page]);

  const all = data ? Object.values(data.counts).reduce((n, c) => n + c, 0) : 0;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <BackLink to={PATHS.adminOrders}><Icon name="chevronLeft" size={16} /> Orders</BackLink>
          <Heading level={1} variant="headlineLg">Returns</Heading>
          <Text tone="secondary">
            Return requests and damaged-plant reports from customers. Open one to approve or reject it; your note is shown to the customer and emailed to them.
          </Text>
        </div>
      </PageHeader>

      <Toolbar>
        <Segmented role="group" aria-label="Show">
          {TABS.map((t) => (
            <SegmentButton key={t.id || 'all'} type="button" aria-pressed={group === t.id} onClick={() => update({ group: t.id })}>
              {t.label}
              {data && <Count>{t.id ? data.counts[t.id] : all}</Count>}
            </SegmentButton>
          ))}
        </Segmented>
        <SearchBox>
          <SearchInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Request no., order no. or email" aria-label="Search returns" />
        </SearchBox>
      </Toolbar>

      {error && <StatusMessage tone="error" title="Couldn't load returns">{error}</StatusMessage>}
      {!data && !error && <Loader />}
      {data && all === 0 && !search && (
        <StatusMessage icon="returns" title="No return requests yet">Customers ask from their order page once it’s delivered.</StatusMessage>
      )}

      {data && (all > 0 || search) && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th $width="170px">Request</Th>
                <Th $width="150px">Order</Th>
                <Th>Customer</Th>
                <Th>Reason</Th>
                <Th $width="220px">Asked for</Th>
                <Th $width="150px">Status</Th>
                <Th $width="70px" $align="right"><span className="visually-hidden">Open</span></Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && (
                <tr><EmptyRow colSpan={7}>{group === 'waiting' && !search ? 'Nothing waiting. All requests have an answer.' : 'No requests match.'}</EmptyRow></tr>
              )}
              {data.items.map((r) => (
                <Tr key={r.id} $dimmed={r.status === 'WITHDRAWN' || r.status === 'REJECTED'}>
                  <Td data-keep>
                    <OrderId>
                      <Link to={reviewLink(r.orderId, r.id)}>{r.id}</Link>
                      <small>{formatWhen(r.createdAt)}</small>
                    </OrderId>
                  </Td>
                  <Td><Link to={PATHS.adminOrder(r.orderId)}>{r.orderId}</Link></Td>
                  <Td>
                    <Customer>
                      <strong>{r.customerName || r.email}</strong>
                      <small>{r.email}</small>
                    </Customer>
                  </Td>
                  <Td>
                    <Customer>
                      <strong>{returnReason(r.reason).label}</strong>
                      <Kind>
                        {r.itemCount} {r.plants ? (r.itemCount === 1 ? 'plant' : 'plants') : r.itemCount === 1 ? 'item' : 'items'}
                        {r.photoCount > 0 && <> · <Icon name="image" size={14} /> {r.photoCount}</>}
                      </Kind>
                    </Customer>
                  </Td>
                  <Td><Muted>{r.resolution === 'REPLACEMENT' ? 'Replacement' : `Refund ${formatPrice(r.refundAmount)}`}</Muted></Td>
                  <Td data-keep><Badge $tone={RETURN_TONE[r.status]}>{RETURN_STATUS_LABEL[r.status]}</Badge></Td>
                  <Td $align="right" data-keep>
                    <Cell $align="right">
                      <IconButton icon="chevronRight" aria-label={`Open request ${r.id}`} onClick={() => navigate(reviewLink(r.orderId, r.id))} />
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
