import { PRODUCT_LIMITS } from '@ecotrivia/shared-utility';
import { Button, IconButton, Input } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { List, Row, RowTools } from './HighlightEditor.style';

export interface HighlightDraft {
  key: string;
  label: string;
  value: string;
}

export const newHighlightDraft = (label = '', value = ''): HighlightDraft => ({ key: crypto.randomUUID(), label, value });

/** Ideas shown as placeholders, in order. */
const EXAMPLES = [
  ['Light', 'Bright, indirect light'],
  ['Water', 'Once a week'],
  ['Size', '30–40 cm tall with pot'],
  ['Pet friendly', 'Yes'],
];

interface Props {
  highlights: HighlightDraft[];
  onChange: (highlights: HighlightDraft[]) => void;
  showErrors?: boolean;
  disabled?: boolean;
}

/** Short "label: value" facts shown near the top of the product page. */
export function HighlightEditor({ highlights, onChange, showErrors, disabled }: Props) {
  const set = (index: number, patch: Partial<HighlightDraft>) =>
    onChange(highlights.map((h, i) => (i === index ? { ...h, ...patch } : h)));
  const move = (index: number, delta: -1 | 1) => {
    const next = [...highlights];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    onChange(next);
  };

  return (
    <div>
      {highlights.length > 0 && (
        <List>
          {highlights.map((h, i) => {
            const [exLabel, exValue] = EXAMPLES[i % EXAMPLES.length];
            const name = h.label.trim() || `highlight ${i + 1}`;
            return (
              <Row key={h.key}>
                <Input
                  value={h.label}
                  onChange={(e) => set(i, { label: e.target.value })}
                  placeholder={exLabel}
                  maxLength={PRODUCT_LIMITS.highlightLabelMax}
                  aria-label={`Highlight ${i + 1} label`}
                  aria-invalid={!!showErrors && !h.label.trim()}
                  disabled={disabled}
                />
                <Input
                  value={h.value}
                  onChange={(e) => set(i, { value: e.target.value })}
                  placeholder={exValue}
                  maxLength={PRODUCT_LIMITS.highlightValueMax}
                  aria-label={`Highlight ${i + 1} text`}
                  aria-invalid={!!showErrors && !h.value.trim()}
                  disabled={disabled}
                />
                <RowTools>
                  <IconButton icon="chevronUp" size="sm" aria-label={`Move ${name} up`} disabled={disabled || i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="chevronDown" size="sm" aria-label={`Move ${name} down`} disabled={disabled || i === highlights.length - 1} onClick={() => move(i, 1)} />
                  <IconButton icon="trash" size="sm" aria-label={`Remove ${name}`} disabled={disabled} onClick={() => onChange(highlights.filter((_, j) => j !== i))} />
                </RowTools>
              </Row>
            );
          })}
        </List>
      )}
      {highlights.length < PRODUCT_LIMITS.maxHighlights ? (
        <Button type="button" variant="outlined" size="sm" startIcon="plus" disabled={disabled} onClick={() => onChange([...highlights, newHighlightDraft()])}>
          Add highlight
        </Button>
      ) : (
        <Hint>That's the most highlights a product can have ({PRODUCT_LIMITS.maxHighlights}).</Hint>
      )}
    </div>
  );
}
