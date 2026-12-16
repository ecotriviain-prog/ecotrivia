import type { SavedAddress } from '@ecotrivia/shared-utility';
import { useState } from 'react';
import { Button, Icon } from '@/components';
import { Actions, Card, Confirm, Default, Lines, Top } from './AddressCard.style';

interface Props {
  address: SavedAddress;
  busy?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onMakeDefault: () => void;
}

/** One saved address: its name (Home, Work…), Default badge, the address and phone, and Edit / Delete / Set as default. */
export function AddressCard({ address: a, busy, onEdit, onDelete, onMakeDefault }: Props) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Card $default={a.isDefault} aria-label={`${a.label ?? 'Address'}${a.isDefault ? ', default' : ''}`}>
      <Top>
        <strong>
          <Icon name={a.label === 'Work' ? 'bag' : a.label === 'Home' || !a.label ? 'home' : 'pin'} size={18} />
          {a.label ?? 'Address'}
        </strong>
        {a.isDefault && <Default><Icon name="check" size={13} strokeWidth={2.6} /> Default</Default>}
      </Top>
      <Lines>
        <strong>{a.fullName}</strong>
        <span>{a.line1}{a.line2 && `, ${a.line2}`}</span>
        <span>{a.city}, {a.state} – {a.postalCode}</span>
        <span><Icon name="phone" size={14} /> {a.phone}</span>
      </Lines>
      {confirming ? (
        <Confirm role="alertdialog" aria-label="Delete this address?">
          <span>Delete this address?</span>
          <Button size="sm" variant="danger" onClick={onDelete} disabled={busy}>Delete</Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
        </Confirm>
      ) : (
        <Actions>
          <Button size="sm" variant="outlined" startIcon="edit" onClick={onEdit} disabled={busy}>Edit</Button>
          <Button size="sm" variant="ghost" startIcon="trash" onClick={() => setConfirming(true)} disabled={busy}>Delete</Button>
          {!a.isDefault && <Button size="sm" variant="ghost" onClick={onMakeDefault} disabled={busy}>Set as default</Button>}
        </Actions>
      )}
    </Card>
  );
}
