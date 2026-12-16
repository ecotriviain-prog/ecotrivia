import { ADDRESS_MAX, type AddressInput, type SavedAddress } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { Button, FormError, Icon, LoadError, StatusMessage } from '@/components';
import { Skeleton } from '@/components/skeleton';
import { useAuth } from '@/context';
import { useAsync } from '@/hooks/useAsync';
import { addressesApi } from '@/services';
import { SectionHead } from '../../components/section-head';
import { AddressCard } from './components/address-card';
import { AddressDialog } from './components/address-dialog';
import { AddCard, Grid } from './AccountAddresses.style';

type Editing = { mode: 'add' } | { mode: 'edit'; address: SavedAddress } | null;

/** My Addresses: saved delivery addresses (default first), with add, edit, delete and "set as default". Checkout offers them. */
export function AccountAddresses() {
  const { user } = useAuth();
  const { data, loading, error, retry } = useAsync(addressesApi.list, []);
  const [list, setList] = useState<SavedAddress[]>();
  const [editing, setEditing] = useState<Editing>(null);
  const [busy, setBusy] = useState<string>();
  const [actionError, setActionError] = useState<string>();

  useEffect(() => setList(data), [data]);

  const run = async (id: string, call: () => Promise<SavedAddress[]>) => {
    setBusy(id);
    setActionError(undefined);
    try {
      setList(await call());
    } catch (e) {
      setActionError((e as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  const save = async (input: AddressInput) => {
    setList(editing?.mode === 'edit' ? await addressesApi.update(editing.address.id, input) : await addressesApi.create(input));
  };

  const full = (list?.length ?? 0) >= ADDRESS_MAX;
  const add = <Button startIcon="plus" onClick={() => setEditing({ mode: 'add' })} disabled={full}>Add new address</Button>;

  return (
    <>
      <SectionHead title="My Addresses" sub="Where we deliver your orders. Checkout starts with your default." action={!!list?.length && add} />
      {loading && <Grid role="status" aria-label="Loading your addresses">{[0, 1].map((i) => <li key={i}><Skeleton $width="100%" $height="190px" /></li>)}</Grid>}
      {error && <LoadError title="We couldn't load your addresses" error={error} onRetry={retry} />}
      {actionError && <FormError role="alert"><Icon name="alert" size={18} /> {actionError}</FormError>}
      {list?.length === 0 && (
        <StatusMessage icon="pin" title="No saved addresses yet" action={add}>
          Save your home or work address to check out faster.
        </StatusMessage>
      )}
      {!!list?.length && (
        <Grid aria-label="Saved addresses">
          {list.map((a) => (
            <AddressCard
              key={a.id}
              address={a}
              busy={busy === a.id}
              onEdit={() => setEditing({ mode: 'edit', address: a })}
              onDelete={() => void run(a.id, () => addressesApi.remove(a.id))}
              onMakeDefault={() => void run(a.id, () => addressesApi.makeDefault(a.id))}
            />
          ))}
          {!full && (
            <li>
              <AddCard type="button" onClick={() => setEditing({ mode: 'add' })}>
                <Icon name="plus" size={26} />
                Add new address
              </AddCard>
            </li>
          )}
        </Grid>
      )}
      {editing && (
        <AddressDialog
          address={editing.mode === 'edit' ? editing.address : undefined}
          start={{ fullName: user?.name ?? '', phone: (user?.phone ?? '').replace(/\D/g, '').slice(-10) }}
          first={!list?.length}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
