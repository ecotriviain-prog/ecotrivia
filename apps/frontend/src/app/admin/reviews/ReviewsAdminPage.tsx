import { AdminReview, Paginated, ReviewStatus } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge, Button, Heading, IconButton, Loader, SearchInput, StatusMessage, Text } from '@/components';
import { PATHS } from '@/router/paths';
import { adminReviewsApi } from '@/services';
import { Stars } from '../../product-details/components/reviews/Stars';
import { EmptyRow, Muted, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { PageHeader, SearchBox, SegmentButton, Segmented, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Actions, Pager, Thumbs, What, Who } from './ReviewsAdminPage.style';

const FILTERS: { value: ReviewStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'PUBLISHED', label: 'On the store' },
  { value: 'HIDDEN', label: 'Hidden' },
];
const WHEN = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** /admin/reviews: every review, newest first. Hide one from the store, show it again, or delete it. */
export function ReviewsAdminPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const status = (params.get('status') ?? '') as ReviewStatus | '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Paginated<AdminReview>>();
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
    adminReviewsApi
      .list({ search: search || undefined, status: status || undefined, page })
      .then((d) => live && (setData(d), setError(undefined)))
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [search, status, page, reload]);

  const run = async (id: string, fn: () => Promise<void>) => {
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
  const remove = (r: AdminReview) => {
    if (window.confirm(`Delete ${r.authorName}'s review of ${r.product.name}? Its photos go too. This can't be undone.`)) {
      void run(r.id, () => adminReviewsApi.remove(r.id));
    }
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Reviews</Heading>
          <Text tone="secondary">
            Written by customers after their order was delivered, and shown on the product page at once. Hide one to take it off the store; the customer can still edit it.
          </Text>
        </div>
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
          <SearchInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Words, product, name or email" aria-label="Search reviews" />
        </SearchBox>
      </Toolbar>

      {error && <StatusMessage tone="error" title="Something went wrong">{error}</StatusMessage>}
      {!data && !error && <Loader />}
      {data && data.total === 0 && !search && !status && (
        <StatusMessage icon="star" title="No reviews yet">Reviews appear here when customers review products they received.</StatusMessage>
      )}

      {data && (data.total > 0 || search || status) && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Review</Th>
                <Th $width="200px">Product</Th>
                <Th $width="220px">Customer</Th>
                <Th $width="120px">Status</Th>
                <Th $width="170px" $align="right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && <tr><EmptyRow colSpan={5}>No reviews match.</EmptyRow></tr>}
              {data.items.map((r) => (
                <Tr key={r.id} $dimmed={r.status === 'HIDDEN'}>
                  <Td>
                    <What>
                      <Stars value={r.rating} size={14} />
                      {r.title && <strong>{r.title}</strong>}
                      <p>{r.body}</p>
                      {r.photos.length > 0 && (
                        <Thumbs>
                          {r.photos.map((p, i) => (
                            <a key={p.id} href={p.variants[p.variants.length - 1]?.url} target="_blank" rel="noreferrer" aria-label={`Open photo ${i + 1}`}>
                              <img src={p.variants[0]?.url} alt="" />
                            </a>
                          ))}
                        </Thumbs>
                      )}
                    </What>
                  </Td>
                  <Td><Link to={PATHS.product(r.product.slug)} target="_blank">{r.product.name}</Link></Td>
                  <Td>
                    <Who>
                      <strong>{r.authorName}</strong>
                      <small>{r.customerEmail}</small>
                      <Muted>{WHEN.format(new Date(r.createdAt))}</Muted>
                    </Who>
                  </Td>
                  <Td data-keep>
                    <Badge $tone={r.status === 'PUBLISHED' ? 'primary' : 'neutral'}>{r.status === 'PUBLISHED' ? 'On the store' : 'Hidden'}</Badge>
                  </Td>
                  <Td $align="right" data-keep>
                    <Actions>
                      <Button
                        size="sm"
                        variant="outlined"
                        disabled={busy === r.id}
                        onClick={() => run(r.id, () => adminReviewsApi.setStatus(r.id, r.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED'))}
                      >
                        {r.status === 'PUBLISHED' ? 'Hide' : 'Show'}
                      </Button>
                      <IconButton icon="trash" size="sm" aria-label={`Delete ${r.authorName}'s review`} disabled={busy === r.id} onClick={() => remove(r)} />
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
