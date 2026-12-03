import type { AdminAnnouncement, AnnouncementInput, AnnouncementStatus } from '@ecotrivia/shared-utility';
import { useCallback, useEffect, useState } from 'react';
import {
  AnnouncementTicker,
  Badge,
  BadgeTone,
  Button,
  FormError,
  Heading,
  IconButton,
  Loader,
  StatusMessage,
  Switch,
  Text,
} from '@/components';
import { adminAnnouncementsApi } from '@/services';
import { AnnouncementForm } from './components/announcement-form';
import { formatShort } from './utils/dates';
import {
  Header,
  List,
  Message,
  Meta,
  Order,
  PreviewCard,
  PreviewEmpty,
  Row,
  RowActions,
  Wrapper,
} from './AnnouncementsAdminPage.style';

const STATUS: Record<AnnouncementStatus, { label: string; tone: BadgeTone }> = {
  LIVE: { label: 'Live', tone: 'primary' },
  SCHEDULED: { label: 'Scheduled', tone: 'secondary' },
  EXPIRED: { label: 'Expired', tone: 'neutral' },
  OFF: { label: 'Off', tone: 'error' },
};

/** `null` = form closed, `'new'` = creating, otherwise the id being edited. */
type Editing = null | 'new' | string;

export function AnnouncementsAdminPage() {
  const [items, setItems] = useState<AdminAnnouncement[]>();
  const [loadError, setLoadError] = useState<string>();
  const [actionError, setActionError] = useState<string>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try {
      setItems(await adminAnnouncementsApi.list());
      setLoadError(undefined);
    } catch (err) {
      setLoadError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Runs a row action, shows its error, then reloads so statuses stay correct. */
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

  const handleSubmit = async (input: AnnouncementInput) => {
    if (editing === 'new') await adminAnnouncementsApi.create(input);
    else if (editing) await adminAnnouncementsApi.update(editing, input);
    setEditing(null);
    await load();
  };

  const move = (index: number, delta: -1 | 1) => {
    if (!items) return;
    const ids = items.map((a) => a.id);
    [ids[index], ids[index + delta]] = [ids[index + delta], ids[index]];
    run(items[index].id, () => adminAnnouncementsApi.reorder(ids));
  };

  const remove = (a: AdminAnnouncement) => {
    if (window.confirm(`Delete “${a.message}”? This can't be undone.`)) {
      run(a.id, () => adminAnnouncementsApi.remove(a.id));
    }
  };

  const live = items?.filter((a) => a.status === 'LIVE') ?? [];

  return (
    <Wrapper>
      <Header>
        <div>
          <Heading level={1} variant="headlineLg">Announcements</Heading>
          <Text tone="secondary">
            Short messages that scroll above the store header. Customers only see the ones marked Live.
          </Text>
        </div>
        <Button startIcon="plus" onClick={() => setEditing('new')} disabled={editing === 'new'}>
          New announcement
        </Button>
      </Header>

      <PreviewCard>
        <Text variant="labelMd" tone="muted">What customers see now</Text>
        {live.length > 0 ? (
          <AnnouncementTicker items={live} />
        ) : (
          <PreviewEmpty>Nothing is live, so the bar is hidden on the store.</PreviewEmpty>
        )}
      </PreviewCard>

      {editing === 'new' && <AnnouncementForm onSubmit={handleSubmit} onCancel={() => setEditing(null)} />}

      {actionError && <FormError role="alert">{actionError}</FormError>}
      {loadError && <StatusMessage tone="error" title="Couldn't load announcements">{loadError}</StatusMessage>}
      {!items && !loadError && <Loader />}
      {items?.length === 0 && editing !== 'new' && (
        <StatusMessage icon="megaphone" title="No announcements yet">
          Add one to start the scrolling bar on the store.
        </StatusMessage>
      )}

      {!!items?.length && (
        <List>
          {items.map((a, i) =>
            editing === a.id ? (
              <li key={a.id}>
                <AnnouncementForm initial={a} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
              </li>
            ) : (
              <Row key={a.id} $dimmed={a.status !== 'LIVE'} aria-busy={busyId === a.id}>
                <Order>
                  <IconButton
                    icon="chevronUp"
                    size="sm"
                    aria-label="Move up"
                    disabled={i === 0 || !!busyId}
                    onClick={() => move(i, -1)}
                  />
                  <IconButton
                    icon="chevronDown"
                    size="sm"
                    aria-label="Move down"
                    disabled={i === items.length - 1 || !!busyId}
                    onClick={() => move(i, 1)}
                  />
                </Order>

                <Message>
                  <strong>
                    {a.emoji && <span aria-hidden>{a.emoji} </span>}
                    {a.message}
                  </strong>
                  <Meta>
                    {a.linkUrl ? `→ ${a.linkUrl}` : 'No link'}
                    {a.startsAt && ` · from ${formatShort(a.startsAt)}`}
                    {a.endsAt && ` · until ${formatShort(a.endsAt)}`}
                  </Meta>
                </Message>

                <Badge $tone={STATUS[a.status].tone}>{STATUS[a.status].label}</Badge>

                <RowActions>
                  <Switch
                    checked={a.isActive}
                    aria-label={a.isActive ? 'Turn off' : 'Turn on'}
                    disabled={busyId === a.id}
                    onChange={(isActive) => run(a.id, () => adminAnnouncementsApi.update(a.id, { isActive }))}
                  />
                  <IconButton icon="edit" aria-label="Edit" onClick={() => setEditing(a.id)} disabled={!!busyId} />
                  <IconButton icon="trash" aria-label="Delete" onClick={() => remove(a)} disabled={!!busyId} />
                </RowActions>
              </Row>
            ),
          )}
        </List>
      )}
    </Wrapper>
  );
}
