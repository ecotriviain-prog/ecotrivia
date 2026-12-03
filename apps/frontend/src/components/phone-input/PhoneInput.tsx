import { InputHTMLAttributes } from 'react';
import { Input } from '../form';
import { Prefix, Wrapper } from './PhoneInput.style';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  /** The 10 local digits, without +91. */
  value: string;
  onChange: (digits: string) => void;
}

/** Indian mobile number: fixed +91 prefix, digits only, max 10. */
export function PhoneInput({ value, onChange, ...rest }: Props) {
  return (
    <Wrapper>
      <Prefix aria-hidden>+91</Prefix>
      <Input
        {...rest}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
        pattern="[6-9][0-9]{9}"
        title="10-digit mobile number starting with 6, 7, 8 or 9"
      />
    </Wrapper>
  );
}
