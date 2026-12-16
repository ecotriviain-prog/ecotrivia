import { AdminSubscriber, AdminSubscriberList, SUBSCRIBER_STATUS_LABEL, SubscriberStatus } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Button, Heading, IconButton, Loader, SearchInput, StatusMessage, Text } from '@/components';
import { adminNewsletterApi } from '@/services';
import { EmptyRow, Muted, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { HeaderActions, PageHeader, SearchBox, SegmentButton, Segmented, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Actions, Pager } from './SubscribersAdminPage.style';

const FILTERS: { value: SubscriberStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'SUBSCRIBED', label: 'Subscribed' },
  { value: 'UNSUBSCRIBED', label: 'Unsubscribed' },
];
const WHEN = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const SOURCE = { FOOTER: 'Footer', HOME: 'Home page', CHECKOUT: 'Checkout', ACCOUNT: 'Account settings' } as const;

/** /admin/subscribers: newsletter sign-ups from the footer and home page; download them as CSV. */
export function SubscribersAdminPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const status = (params.get('status') ?? '') as SubscriberStatus | '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<AdminSubscriberList>();
  const [error, setError] = useState<string>();
  const [typed, setTyped] = useState(search);
  const [busy, setBusy] = useState<string>();
  const [reload, setReload] = useState(0);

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
    adminNewsletterApi
      .list({ search: search || undefined, status: status || undefined, page })
      .then((d) => live && (setData(d), setError(undefined)))
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [search, status, page, reload]);

  const run = async (id: string, fn: () => Promise<unknown>) => {
    setBusy(id);
    try {
      await fn();
      setReload((n) => n + 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(undefined);
    }
  };
  const remove = (s: AdminSubscriber) => {
    if (window.confirm(`Delete ${s.email} from the list? This can't be undone.`)) void run(s.id, () => adminNewsletterApi.remove(s.id));
  };
  const download = () => run('export', () => adminNewsletterApi.exportCsv({ search: search || undefined, status: status || undefined }));

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Newsletter subscribers</Heading>
          <Text tone="secondary">
            People who signed up in the footer or on the home page.{data && <> <strong>{data.subscribedCount} subscribed.</strong></>} Download the
            list as CSV to import into your email tool; mark someone unsubscribed when they ask to stop.
          </Text>
        </div>
        <HeaderActions>
          <Button variant="outlined" startIcon="download" onClick={download} disabled={busy === 'export' || !data?.total}>
            {busy === 'export' ? 'Preparing…' : 'Download CSV'}
          </Button>
        </HeaderActions>
      </PageHeader>

      <Toolbar>
        <Segmented role="group" aria-label="Status">
          {FILTERS.map((f) => (
            <SegmentButton key={f.value || 'all'} type="button" aria-pressed={status === f.value} onClick={() => update({ status: f.value || undefined })}>
              {f.label}
            </SegmentButton>
          ))}
        </Segmented>
        <SearchBox>
          <SearchInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search emails" aria-label="Search subscribers" />
        </SearchBox>
      </Toolbar>

      {error && <StatusMessage tone="error" title="Something went wrong">{error}</StatusMessage>}
      {!data && !error && <Loader />}
      {data && data.total === 0 && !search && !status && (
        <StatusMessage icon="mail" title="No subscribers yet">Sign-ups from the footer and the home page appear here.</StatusMessage>
      )}

      {data && (data.total > 0 || search || status) && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Email</Th>
                <Th $width="140px">Signed up from</Th>
                <Th $width="180px">Date</Th>
                <Th $width="140px">Status</Th>
                <Th $width="190px" $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && <tr><EmptyRow colSpan={5}>No subscribers match.</EmptyRow></tr>}
              {data.items.map((s) => (
                <Tr key={s.id} $dimmed={s.status === 'UNSUBSCRIBED'}>
                  <Td><a href={`mailto:${s.email}`}>{s.email}</a></Td>
                  <Td>{SOURCE[s.source]}</Td>
                  <Td>
                    {WHEN.format(new Date(s.createdAt))}
                    {s.unsubscribedAt && <Muted as="div">Left {WHEN.format(new Date(s.unsubscribedAt))}</Muted>}
                  </Td>
                  <Td data-keep>
                    <Badge $tone={s.status === 'SUBSCRIBED' ? 'primary' : 'neutral'}>{SUBSCRIBER_STATUS_LABEL[s.status]}</Badge>
                  </Td>
                  <Td $align="right" data-keep>
                    <Actions>
                      <Button size="sm" variant="outlined" disabled={busy === s.id}
                        onClick={() => run(s.id, () => adminNewsletterApi.setStatus(s.id, s.status === 'SUBSCRIBED' ? 'UNSUBSCRIBED' : 'SUBSCRIBED'))}>
                        {s.status === 'SUBSCRIBED' ? 'Unsubscribe' : 'Resubscribe'}
                      </Button>
                      <IconButton icon="trash" size="sm" aria-label={`Delete ${s.email}`} disabled={busy === s.id} onClick={() => remove(s)} />
                    </Actions>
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
