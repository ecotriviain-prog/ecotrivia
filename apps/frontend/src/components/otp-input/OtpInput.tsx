import { ClipboardEvent, KeyboardEvent, useRef } from 'react';
import { Box, Row } from './OtpInput.style';

interface Props {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
}

/** One box per digit. Typing advances, Backspace goes back, pasting a full code fills all boxes. */
export function OtpInput({ value, onChange, length = 6, disabled, invalid, onComplete }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const update = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
    return clean;
  };

  const handleInput = (i: number, raw: string) => {
    const typed = raw.replace(/\D/g, '');
    if (!typed) return;
    // Autofill (e.g. iOS "From Messages") can drop the whole code into one box.
    const next = update(value.slice(0, i) + typed + value.slice(i + typed.length));
    refs.current[Math.min(next.length, length - 1)]?.focus();
  };

  const handleKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const at = digits[i] ? i : i - 1;
      if (at < 0) return;
      update(value.slice(0, at) + value.slice(at + 1));
      refs.current[at]?.focus();
    } else if (e.key === 'ArrowLeft') refs.current[i - 1]?.focus();
    else if (e.key === 'ArrowRight') refs.current[i + 1]?.focus();
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const next = update(e.clipboardData.getData('text'));
    refs.current[Math.min(next.length, length - 1)]?.focus();
  };

  return (
    <Row role="group" aria-label={`${length}-digit code`}>
      {digits.map((d, i) => (
        <Box
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          disabled={disabled}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          $filled={!!d}
        />
      ))}
    </Row>
  );
}
