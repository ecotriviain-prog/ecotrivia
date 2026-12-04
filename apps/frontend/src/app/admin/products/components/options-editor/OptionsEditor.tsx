import { PRODUCT_OPTION_LIMITS as L } from '@ecotrivia/shared-utility';
import { Button, IconButton, Input, Switch } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { newOptionDraft, newValueDraft, OptionDraft } from '../variant-editor/pricing';
import { Actions, Card, Head, List, Tools, Value, Values } from './OptionsEditor.style';

/** Quick starts; the admin can type any name. */
const SUGGESTIONS: { name: string; swatches: boolean }[] = [
  { name: 'Size', swatches: false },
  { name: 'Planter', swatches: false },
  { name: 'Colour', swatches: true },
  { name: 'Pack', swatches: false },
];

interface Props {
  options: OptionDraft[];
  onChange: (options: OptionDraft[]) => void;
  showErrors?: boolean;
  disabled?: boolean;
}

/** The ways a product varies (Size × Planter × Colour), each with its values. */
export function OptionsEditor({ options, onChange, showErrors, disabled }: Props) {
  const setOption = (i: number, patch: Partial<OptionDraft>) => onChange(options.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  const swap = <T,>(list: T[], i: number, d: -1 | 1) => {
    const next = [...list];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    return next;
  };
  const taken = new Set(options.map((o) => o.name.trim().toLowerCase()));

  return (
    <div>
      {options.length > 0 && (
        <List>
          {options.map((o, i) => {
            const label = o.name.trim() || `Option ${i + 1}`;
            const names = o.values.map((v) => v.name.trim().toLowerCase());
            return (
              <Card key={o.key}>
                <Head>
                  <Input
                    value={o.name}
                    onChange={(e) => setOption(i, { name: e.target.value })}
                    placeholder={['Size', 'Planter', 'Colour'][i]}
                    maxLength={L.nameMax}
                    aria-label={`Option ${i + 1} name`}
                    aria-invalid={!!showErrors && !o.name.trim()}
                    disabled={disabled}
                  />
                  <Switch checked={o.swatches} onChange={(on) => setOption(i, { swatches: on })} label="Show as colour swatches" disabled={disabled} />
                  <Tools>
                    <IconButton icon="chevronUp" size="sm" aria-label={`Move ${label} up`} disabled={disabled || i === 0} onClick={() => onChange(swap(options, i, -1))} />
                    <IconButton icon="chevronDown" size="sm" aria-label={`Move ${label} down`} disabled={disabled || i === options.length - 1} onClick={() => onChange(swap(options, i, 1))} />
                    <IconButton icon="trash" size="sm" aria-label={`Remove ${label}`} disabled={disabled} onClick={() => onChange(options.filter((_, j) => j !== i))} />
                  </Tools>
                </Head>
                <Values aria-label={`${label} values`}>
                  {o.values.map((v, k) => {
                    const name = v.name.trim() || `value ${k + 1}`;
                    const clash = !!v.name.trim() && names.indexOf(v.name.trim().toLowerCase()) !== k;
                    const setValue = (patch: Partial<typeof v>) =>
                      setOption(i, { values: o.values.map((x, j) => (j === k ? { ...x, ...patch } : x)) });
                    return (
                      <Value key={v.key}>
                        {o.swatches && (
                          <input type="color" value={v.color} onChange={(e) => setValue({ color: e.target.value })} aria-label={`Colour of ${name}`} disabled={disabled} />
                        )}
                        <Input
                          value={v.name}
                          onChange={(e) => setValue({ name: e.target.value.replace('/', '') })}
                          placeholder={o.swatches ? 'White' : ['Small', 'Medium', 'Large'][k] ?? 'Value'}
                          maxLength={L.valueMax}
                          aria-label={`${label} value ${k + 1}`}
                          aria-invalid={(!!showErrors && !v.name.trim()) || clash}
                          title={clash ? 'Same as another value' : undefined}
                          disabled={disabled}
                        />
                        <IconButton
                          icon="close"
                          size="sm"
                          aria-label={`Remove ${name}`}
                          disabled={disabled || o.values.length === 1}
                          onClick={() => setOption(i, { values: o.values.filter((_, j) => j !== k) })}
                        />
                      </Value>
                    );
                  })}
                </Values>
                {o.values.length < L.maxValues ? (
                  <div>
                    <Button type="button" variant="ghost" size="sm" startIcon="plus" disabled={disabled}
                      onClick={() => setOption(i, { values: [...o.values, newValueDraft()] })}>
                      Add {o.name.trim().toLowerCase() || 'value'}
                    </Button>
                  </div>
                ) : (
                  <Hint>That's the most values an option can have ({L.maxValues}).</Hint>
                )}
              </Card>
            );
          })}
        </List>
      )}

      {options.length < L.maxOptions && (
        <Actions>
          <span>{options.length ? 'Add another option:' : 'Sold in sizes, colours or planters? Add an option:'}</span>
          {SUGGESTIONS.filter((s) => !taken.has(s.name.toLowerCase())).map((s) => (
            <Button key={s.name} type="button" variant="outlined" size="sm" startIcon="plus" disabled={disabled}
              onClick={() => onChange([...options, newOptionDraft(s.name, s.swatches)])}>
              {s.name}
            </Button>
          ))}
          <Button type="button" variant="ghost" size="sm" startIcon="plus" disabled={disabled} onClick={() => onChange([...options, newOptionDraft()])}>
            Other
          </Button>
        </Actions>
      )}
    </div>
  );
}
