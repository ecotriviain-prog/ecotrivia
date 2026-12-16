import { ADDRESS_LABELS, INDIAN_STATES, type AddressInput, type SavedAddress } from '@ecotrivia/shared-utility';
import { FormEvent, useState } from 'react';
import { Button, Field, FormError, Icon, Input, Modal, PhoneInput, Select } from '@/components';
import { Body, Check, Chips, Chip, Foot, Head, Row3, Row2 } from './AddressDialog.style';

interface Props {
  /** The address being edited; undefined to add a new one. */
  address?: SavedAddress;
  /** Name and phone to start a new address with (the shopper's own). */
  start?: Partial<AddressInput>;
  /** The first address is always the default, so the box isn't offered. */
  first?: boolean;
  onSave: (input: AddressInput) => Promise<void>;
  onClose: () => void;
}

const blank = (start?: Partial<AddressInput>): AddressInput => ({
  label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', isDefault: false, ...start,
});

/** Add or edit an address: Home / Work / Other, name, phone, the address, and "make default". */
export function AddressDialog({ address, start, first, onSave, onClose }: Props) {
  const [form, setForm] = useState<AddressInput>(() => (address ? { ...address, isDefault: address.isDefault } : blank(start)));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const set = (key: keyof AddressInput) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(undefined);
    try {
      await onSave({ ...form, line2: form.line2 || undefined });
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} labelledBy="address-dialog-title" size="md">
      <form onSubmit={submit}>
        <Head>
          <h2 id="address-dialog-title">{address ? 'Edit address' : 'Add a new address'}</h2>
          <p>We deliver within India only.</p>
        </Head>
        <Body>
          <Chips role="radiogroup" aria-label="Save as">
            {ADDRESS_LABELS.map((l) => (
              <Chip key={l} type="button" role="radio" aria-checked={form.label === l} $on={form.label === l} onClick={() => setForm((f) => ({ ...f, label: l }))}>
                <Icon name={l === 'Home' ? 'home' : l === 'Work' ? 'bag' : 'pin'} size={16} /> {l}
              </Chip>
            ))}
          </Chips>
          <Row2>
            <Field>Full name<Input required minLength={2} maxLength={80} autoComplete="name" value={form.fullName} onChange={set('fullName')} /></Field>
            <Field>Phone<PhoneInput required value={form.phone} onChange={(phone) => setForm((f) => ({ ...f, phone }))} aria-label="Phone" /></Field>
          </Row2>
          <Field>
            Address
            <Input required minLength={3} maxLength={200} autoComplete="address-line1" placeholder="House number, street, area" value={form.line1} onChange={set('line1')} />
          </Field>
          <Field>
            Apartment, landmark (optional)
            <Input maxLength={200} autoComplete="address-line2" value={form.line2 ?? ''} onChange={set('line2')} />
          </Field>
          <Row3>
            <Field>City<Input required minLength={2} maxLength={80} autoComplete="address-level2" value={form.city} onChange={set('city')} /></Field>
            <Field>
              State
              <Select required autoComplete="address-level1" value={form.state} onChange={set('state')}>
                <option value="" disabled>Choose…</option>
                {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
            <Field>
              PIN code
              <Input required inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" maxLength={6} title="6-digit PIN code"
                value={form.postalCode} onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} />
            </Field>
          </Row3>
          {!first && !address?.isDefault && (
            <Check>
              <input type="checkbox" checked={!!form.isDefault} onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))} />
              Make this my default address
            </Check>
          )}
          {error && <FormError role="alert"><Icon name="alert" size={18} /> {error}</FormError>}
        </Body>
        <Foot>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : address ? 'Save changes' : 'Save address'}</Button>
        </Foot>
      </form>
    </Modal>
  );
}
