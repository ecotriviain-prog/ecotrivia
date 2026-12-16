import type { Order } from '@ecotrivia/shared-utility';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, LoadError, StatusMessage } from '@/components';
import { Skeleton } from '@/components/skeleton';
import { useAsync } from '@/hooks/useAsync';
import { PATHS } from '@/router/paths';
import { ordersApi } from '@/services';
import { SectionHead } from '../../components/section-head';
import { groupOf, ORDER_GROUPS, type OrderGroup } from '../../orderProgress';
import { OrderCard } from './components/order-card';
import { OrderFilters, type PeriodOption } from './components/order-filters';
import { List, LoadingCard } from './AccountOrders.style';

const DAY = 86_400_000;

/** "Any time", the last 30 days and 6 months, then each year the shopper ordered in. */
function periodsFor(orders: Order[]): PeriodOption[] {
  const years = [...new Set(orders.map((o) => new Date(o.createdAt).getFullYear()))].sort((a, b) => b - a);
  return [
    { id: 'all', label: 'Any time' },
    { id: '30d', label: 'Last 30 days' },
    { id: '6m', label: 'Last 6 months' },
    ...years.map((y) => ({ id: String(y), label: String(y) })),
  ];
}

function inPeriod(order: Order, period: string, now: number) {
  const at = new Date(order.createdAt);
  if (period === '30d') return now - at.getTime() <= 30 * DAY;
  if (period === '6m') return now - at.getTime() <= 183 * DAY;
  if (/^\d{4}$/.test(period)) return at.getFullYear() === Number(period);
  return true;
}

/** My Orders: status tabs with counts, a date filter, and a card per order with its tracker. Choices live in the address. */
export function AccountOrders() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data: loaded, loading, error, retry } = useAsync(ordersApi.mine, []);
  // Orders changed here (cancelled), shown as they are now without reloading the list.
  const [changed, setChanged] = useState<Record<string, Order>>({});
  const orders = useMemo(() => loaded?.map((o) => changed[o.id] ?? o), [loaded, changed]);
  const onChange = (o: Order) => setChanged((c) => ({ ...c, [o.id]: o }));

  const asked = params.get('show');
  const group: OrderGroup = ORDER_GROUPS.some((g) => g.id === asked) ? (asked as OrderGroup) : 'all';
  const period = params.get('when') ?? 'all';

  const choose = (key: 'show' | 'when', value: string) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (value === 'all') next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const { inTime, counts, shown, periods } = useMemo(() => {
    const all = orders ?? [];
    const now = Date.now();
    const inTime = all.filter((o) => inPeriod(o, period, now));
    const counts: Record<OrderGroup, number> = { all: inTime.length, processing: 0, delivered: 0, cancelled: 0 };
    inTime.forEach((o) => counts[groupOf(o.status)]++);
    const shown = group === 'all' ? inTime : inTime.filter((o) => groupOf(o.status) === group);
    return { inTime, counts, shown, periods: periodsFor(all) };
  }, [orders, period, group]);

  return (
    <>
      <SectionHead title="My Orders" sub="Track your orders and see their details" />
      {loading && (
        <List role="status" aria-label="Loading your orders">
          {[0, 1].map((i) => (
            <LoadingCard key={i} aria-hidden>
              <Skeleton $width="96px" $height="96px" />
              <div><Skeleton $width="min(100%, 240px)" $height="20px" /><Skeleton $width="160px" /></div>
            </LoadingCard>
          ))}
        </List>
      )}
      {error && <LoadError title="We couldn't load your orders" error={error} onRetry={retry} />}
      {orders?.length === 0 && (
        <StatusMessage icon="package" title="No orders yet" action={<Button onClick={() => navigate(PATHS.shop)}>Start shopping</Button>}>
          When you place an order, it will show up here.
        </StatusMessage>
      )}
      {!!orders?.length && (
        <>
          <OrderFilters
            group={group}
            counts={counts}
            onGroup={(g) => choose('show', g)}
            period={periods.some((p) => p.id === period) ? period : 'all'}
            periods={periods}
            onPeriod={(p) => choose('when', p)}
          />
          {shown.length ? (
            <List>
              {shown.map((o) => (
                <li key={o.id}><OrderCard order={o} onChange={onChange} /></li>
              ))}
            </List>
          ) : (
            <StatusMessage
              icon="package"
              title="No orders here"
              action={<Button variant="outlined" onClick={() => setParams({}, { replace: true })}>Show all orders</Button>}
            >
              {inTime.length ? 'None of your orders in this period match this filter.' : 'You didn’t place any orders in this period.'}
            </StatusMessage>
          )}
        </>
      )}
    </>
  );
}
