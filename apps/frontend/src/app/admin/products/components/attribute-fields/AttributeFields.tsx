import { AttributeField, AttributeValue, LIST_ITEM_MAX_LENGTH, LIST_MAX_ITEMS, ProductAttributes, TEXT_MAX_LENGTH } from '@ecotrivia/shared-utility';
import { Field, Input, Select, TextArea } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { FieldError, Grid, Group, GroupNote, Unit } from './AttributeFields.style';

/** What the form holds for one detail: always strings, so half-typed numbers survive. */
export type AttributeDraft = string | { min: string; max: string };
export type AttributeDrafts = Record<string, AttributeDraft>;

const isRangeDraft = (v: AttributeDraft | undefined): v is { min: string; max: string } => typeof v === 'object' && v !== null;

/** Saved details → form values. */
export function toAttributeDrafts(fields: AttributeField[], attributes: ProductAttributes): AttributeDrafts {
  const out: AttributeDrafts = {};
  for (const f of fields) {
    const v: AttributeValue | undefined = attributes[f.key];
    if (v === undefined) continue;
    if (typeof v === 'boolean') out[f.key] = v ? 'yes' : 'no';
    else if (Array.isArray(v)) out[f.key] = v.join('\n');
    else if (typeof v === 'object') out[f.key] = { min: String(v.min), max: String(v.max) };
    else out[f.key] = String(v);
  }
  return out;
}

/** Form values → raw details for cleanAttributes (which checks them and drops empty ones). */
export function fromAttributeDrafts(fields: AttributeField[], drafts: AttributeDrafts): Record<string, unknown> {
  const num = (s: string) => (s.trim() === '' ? NaN : Number(s));
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const d = drafts[f.key];
    if (d === undefined) continue;
    if (isRangeDraft(d)) {
      if (d.min.trim() || d.max.trim()) out[f.key] = { min: num(d.min), max: d.max.trim() ? num(d.max) : num(d.min) };
      continue;
    }
    if (!d.trim()) continue;
    if (f.kind === 'yesno') out[f.key] = d === 'yes';
    else if (f.kind === 'number') out[f.key] = num(d);
    else if (f.kind === 'list') out[f.key] = d.split('\n');
    else out[f.key] = d;
  }
  return out;
}

interface Props {
  /** Fields in the order to show; grouped by where the store shows them. */
  fields: AttributeField[];
  values: AttributeDrafts;
  onChange: (key: string, value: AttributeDraft) => void;
  /** From cleanAttributes, shown once the admin has tried to save. */
  errors: Record<string, string>;
  showErrors?: boolean;
  disabled?: boolean;
  /** Group headings; a group with no fields is skipped. */
  groups?: { show: AttributeField['show']; title: string; note: string }[];
}

const DEFAULT_GROUPS: NonNullable<Props['groups']> = [
  { show: 'strip', title: 'Quick facts', note: 'Shown as a strip under the name, and in the specifications table.' },
  { show: 'spec', title: 'Details', note: 'Listed in the specifications table.' },
  { show: 'section', title: 'Guides', note: 'Each becomes its own section on the page. One point per line.' },
];

/** The form boxes for a product type's details, built from its spec. */
export function AttributeFields({ fields, values, onChange, errors, showErrors, disabled, groups = DEFAULT_GROUPS }: Props) {
  return (
    <>
      {groups.map((g) => {
        const inGroup = fields.filter((f) => f.show === g.show);
        if (!inGroup.length) return null;
        return (
          <Group key={g.show}>
            <legend>{g.title}</legend>
            <GroupNote>{g.note}</GroupNote>
            <Grid>
              {inGroup.map((f) => (
                <OneField
                  key={f.key}
                  field={f}
                  value={values[f.key]}
                  onChange={(v) => onChange(f.key, v)}
                  error={showErrors ? errors[f.key] : undefined}
                  disabled={disabled}
                />
              ))}
            </Grid>
          </Group>
        );
      })}
    </>
  );
}

function OneField({ field: f, value, onChange, error, disabled }: {
  field: AttributeField;
  value: AttributeDraft | undefined;
  onChange: (v: AttributeDraft) => void;
  error?: string;
  disabled?: boolean;
}) {
  const text = typeof value === 'string' ? value : '';
  const invalid = !!error;
  const unit = f.unit ? <span>{f.unit}</span> : null;
  let control;

  switch (f.kind) {
    case 'select':
    case 'yesno': {
      const options = f.kind === 'yesno' ? [['yes', 'Yes'], ['no', 'No']] : (f.options ?? []).map((o) => [o, o]);
      control = (
        <Select value={text} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} disabled={disabled}>
          <option value="">Not set</option>
          {options.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </Select>
      );
      break;
    }
    case 'number':
      control = (
        <Unit>
          <Input type="number" inputMode="decimal" value={text} min={f.min} max={f.max} step="any" placeholder={f.placeholder}
            onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} disabled={disabled} />
          {unit}
        </Unit>
      );
      break;
    case 'range': {
      const r = isRangeDraft(value) ? value : { min: '', max: '' };
      control = (
        <Unit>
          <Input type="number" inputMode="decimal" value={r.min} min={f.min} max={f.max} step="any" placeholder="From"
            onChange={(e) => onChange({ ...r, min: e.target.value })} aria-invalid={invalid} aria-label={`${f.label} from`} disabled={disabled} />
          <span>to</span>
          <Input type="number" inputMode="decimal" value={r.max} min={f.min} max={f.max} step="any" placeholder="To"
            onChange={(e) => onChange({ ...r, max: e.target.value })} aria-invalid={invalid} aria-label={`${f.label} to`} disabled={disabled} />
          {unit}
        </Unit>
      );
      break;
    }
    case 'list':
      control = (
        <TextArea value={text} rows={Math.min(8, Math.max(3, text.split('\n').length + 1))} placeholder={f.placeholder}
          maxLength={LIST_MAX_ITEMS * (LIST_ITEM_MAX_LENGTH + 1)} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} disabled={disabled} />
      );
      break;
    default:
      control = (
        <Input value={text} maxLength={TEXT_MAX_LENGTH} placeholder={f.placeholder}
          onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} disabled={disabled} />
      );
  }

  // Range inputs carry their own labels; an outer <label> would only reach the first box.
  const isRange = f.kind === 'range';
  return (
    <Field as={isRange ? 'div' : undefined} data-wide={f.kind === 'list' || undefined} role={isRange ? 'group' : undefined} aria-label={isRange ? f.label : undefined}>
      <span>
        {f.label}
        {f.kind === 'list' && <Hint> (one point per line, up to {LIST_MAX_ITEMS})</Hint>}
      </span>
      {control}
      {error ? <FieldError>{error}</FieldError> : f.hint && <Hint>{f.hint}</Hint>}
    </Field>
  );
}
