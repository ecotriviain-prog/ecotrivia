import { InputHTMLAttributes, useState } from 'react';
import { Icon } from '../icon';
import { Toggle, Wrapper } from './PasswordInput.style';
import { Input } from '../form';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** Password field with a show / hide toggle. */
export function PasswordInput(props: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <Wrapper>
      <Input {...props} type={visible ? 'text' : 'password'} />
      <Toggle
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
      >
        <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
      </Toggle>
    </Wrapper>
  );
}
