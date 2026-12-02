import { Fill, ProgressTone, Track } from './ProgressBar.style';

interface Props {
  /** 0–100 */
  value: number;
  tone?: ProgressTone;
  label: string;
}

export function ProgressBar({ value, tone = 'primary', label }: Props) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <Track role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamped)}>
      <Fill $value={clamped} $tone={tone} />
    </Track>
  );
}
