import { InputHTMLAttributes } from 'react';
import { Knob, Label, Root, Track } from './Switch.style';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Visible label; omit and pass aria-label for icon-only rows. */
  label?: string;
}

/** On/off toggle — a real checkbox with role="switch", so keyboard and screen readers work. */
export function Switch({ checked, onChange, label, disabled, ...rest }: Props) {
  return (
    <Root $disabled={!!disabled}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        {...rest}
      />
      <Track $checked={checked} aria-hidden>
        <Knob $checked={checked} />
      </Track>
      {label && <Label>{label}</Label>}
    </Root>
  );
}
