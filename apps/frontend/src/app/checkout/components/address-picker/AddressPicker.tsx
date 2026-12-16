import type { SavedAddress } from '@ecotrivia/shared-utility';
import { Link } from 'react-router-dom';
import { Icon } from '@/components';
import { PATHS } from '@/router/paths';
import { Dot, Head, List, Option } from './AddressPicker.style';

export const NEW_ADDRESS = 'new';

interface Props {
  addresses: SavedAddress[];
  /** A saved address's id, or NEW_ADDRESS. */
  value: string;
  onChange: (value: string) => void;
}

/** Checkout's saved addresses as radio cards (default first), then "Use a new address". */
export function AddressPicker({ addresses, value, onChange }: Props) {
  return (
    <div>
      <Head>
        <span>Deliver to</span>
        <Link to={PATHS.accountAddresses}>Manage addresses</Link>
      </Head>
      <List role="radiogroup" aria-label="Saved addresses">
        {addresses.map((a) => (
          <li key={a.id}>
            <Option type="button" role="radio" aria-checked={value === a.id} $on={value === a.id} onClick={() => onChange(a.id)}>
              <Dot $on={value === a.id} aria-hidden />
              <span>
                <strong>
                  {a.label ?? 'Address'}
                  {a.isDefault && <small>Default</small>}
                </strong>
                <span>{a.fullName} · {a.phone}</span>
                <span>{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} – {a.postalCode}</span>
              </span>
            </Option>
          </li>
        ))}
        <li>
          <Option type="button" role="radio" aria-checked={value === NEW_ADDRESS} $on={value === NEW_ADDRESS} onClick={() => onChange(NEW_ADDRESS)}>
            <Dot $on={value === NEW_ADDRESS} aria-hidden />
            <span><strong><Icon name="plus" size={16} /> Use a new address</strong></span>
          </Option>
        </li>
      </List>
    </div>
  );
}
