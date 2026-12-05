import {
  ENQUIRY_SOURCE_LABEL,
  AdminEnquiry, ENQUIRY_LIMITS, ENQUIRY_LOCATIONS_LABEL, ENQUIRY_STATUSES, ENQUIRY_STATUS_LABEL, EnquiryStatus, Paginated,
} from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge, BadgeTone, Button, Heading, IconButton, Loader, SearchInput, Select, StatusMessage, Text, TextArea } from '@/components';
import { PATHS } from '@/router/paths';
import { adminEnquiriesApi } from '@/services';
import { EmptyRow, Muted, Table, TableWrap, Td, Th, Tr } from '../shared/AdminTable.style';
import { PageHeader, SearchBox, SegmentButton, Segmented, Toolbar, Wrapper } from '../shared/AdminUi.style';
import { Actions, NoteBox, Pager, Stack } from './EnquiriesAdminPage.style';

const FILTERS: { value: EnquiryStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  ...ENQUIRY_STATUSES.map((s) => ({ value: s, label: ENQUIRY_STATUS_LABEL[s] })),
];
const WHEN = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const TONE: Record<EnquiryStatus, BadgeTone> = { NEW: 'tertiary', CONTACTED: 'primary', CLOSED: 'neutral' };

/** /admin/enquiries: bulk quote and call-back requests from corporate gift pages, newest first. */
export function EnquiriesAdminPage() {
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const status = (params.get('status') ?? '') as EnquiryStatus | '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [data, setData] = useState<Paginated<AdminEnquiry> & { newCount: number }>();
  const [error, setError] = useState<string>();
  const [typed, setTyped] = useState(search);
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
    adminEnquiriesApi
      .list({ search: search || undefined, status: status || undefined, page })
      .then((d) => live && (setData(d), setError(undefined)))
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [search, status, page, reload]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <Wrapper>
      <PageHeader>
        <div>
          <Heading level={1} variant="headlineLg">Corporate enquiries</Heading>
          <Text tone="secondary">
            Bulk quote and call-back requests sent from products with bulk pricing. Call them back, then mark each one contacted or closed.
            {data && data.newCount > 0 && <> <strong>{data.newCount} new.</strong></>}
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
          <SearchInput value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Name, company, phone, email, product, city or service" aria-label="Search enquiries" />
        </SearchBox>
      </Toolbar>

      {error && <StatusMessage tone="error" title="Something went wrong">{error}</StatusMessage>}
      {!data && !error && <Loader />}
      {data && data.total === 0 && !search && !status && (
        <StatusMessage icon="mail" title="No enquiries yet">
          Give a product bulk pricing (in the product editor) and its page takes quote and call-back requests. They arrive here.
        </StatusMessage>
      )}

      {data && (data.total > 0 || search || status) && (
        <TableWrap>
          <Table>
            <thead>
              <tr>
                <Th>Request</Th>
                <Th $width="240px">Contact</Th>
                <Th $width="280px">Notes</Th>
                <Th $width="170px" $align="right">Status</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && <tr><EmptyRow colSpan={4}>No enquiries match.</EmptyRow></tr>}
              {data.items.map((e) => (
                <EnquiryRow key={e.id} enquiry={e} onChanged={() => setReload((n) => n + 1)} onError={setError} />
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

function EnquiryRow({ enquiry: e, onChanged, onError }: { enquiry: AdminEnquiry; onChanged: () => void; onError: (m: string) => void }) {
  const [note, setNote] = useState(e.note);
  const [busy, setBusy] = useState(false);
  useEffect(() => setNote(e.note), [e.note]);

  const save = async (next: { status?: EnquiryStatus; note?: string }) => {
    setBusy(true);
    try {
      await adminEnquiriesApi.update(e.id, { status: next.status ?? e.status, note: next.note ?? e.note });
      onChanged();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!window.confirm(`Delete ${e.name}'s enquiry? This can't be undone.`)) return;
    setBusy(true);
    try {
      await adminEnquiriesApi.remove(e.id);
      onChanged();
    } catch (err) {
      onError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <Tr $dimmed={e.status === 'CLOSED'}>
      <Td>
        <Stack>
          <strong>
            {e.source === 'SERVICE' ? `${e.service} · ${e.city}`
              : e.product ? <Link to={PATHS.product(e.product.slug)} target="_blank">{e.productName}</Link> : (e.productName ?? 'Product removed')}
            {e.variantName && ` · ${e.variantName}`}
          </strong>
          {e.message && <small>“{e.message}”</small>}
          <small>
            {ENQUIRY_SOURCE_LABEL[e.source]}
            {e.quantity && ` · ${e.quantity} units`}
            {e.locations && ` · ${ENQUIRY_LOCATIONS_LABEL[e.locations]}`}
          </small>
          <Muted>{WHEN.format(new Date(e.createdAt))}</Muted>
        </Stack>
      </Td>
      <Td>
        <Stack>
          <strong>{e.name}</strong>
          {e.company && <small>{e.company}</small>}
          <a href={`tel:+91${e.phone}`}>+91 {e.phone.slice(0, 5)} {e.phone.slice(5)}</a>
          {e.email && <a href={`mailto:${e.email}`}>{e.email}</a>}
        </Stack>
      </Td>
      <Td data-keep>
        <NoteBox>
          <TextArea
            value={note}
            maxLength={ENQUIRY_LIMITS.noteMax}
            onChange={(ev) => setNote(ev.target.value)}
            placeholder="Called on Monday, sending a quote…"
            aria-label={`Notes on ${e.name}'s enquiry`}
          />
          {note !== e.note && (
            <Button size="sm" variant="outlined" disabled={busy} onClick={() => save({ note })}>Save note</Button>
          )}
        </NoteBox>
      </Td>
      <Td $align="right" data-keep>
        <Actions>
          <Badge $tone={TONE[e.status]}>{ENQUIRY_STATUS_LABEL[e.status]}</Badge>
          <Select value={e.status} disabled={busy} onChange={(ev) => save({ status: ev.target.value as EnquiryStatus })} aria-label={`Status of ${e.name}'s enquiry`}>
            {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{ENQUIRY_STATUS_LABEL[s]}</option>)}
          </Select>
          <IconButton icon="trash" size="sm" aria-label={`Delete ${e.name}'s enquiry`} disabled={busy} onClick={remove} />
        </Actions>
      </Td>
    </Tr>
  );
}
