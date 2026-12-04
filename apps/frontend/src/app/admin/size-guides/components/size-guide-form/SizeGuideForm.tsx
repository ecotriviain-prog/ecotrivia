import { AdminSizeGuide, cleanSizeGuide, SIZE_GUIDE_LIMITS as L, SizeGuideInput, sizeGuideProblems } from '@ecotrivia/shared-utility';
import { FormEvent, useMemo, useState } from 'react';
import { Button, Field, FormError, IconButton, Input, SizeGuideTable, TextArea } from '@/components';
import { Form, FormActions, FormIntro, FormTitle, Hint } from '../../../shared/AdminUi.style';
import { Grid, GridActions, Preview, Problems } from './SizeGuideForm.style';

interface Props {
  initial?: AdminSizeGuide;
  onSubmit: (input: SizeGuideInput) => Promise<void>;
  onCancel: () => void;
}

const STARTER: SizeGuideInput = {
  name: '',
  columns: ['Size', '', ''],
  rows: [['Small', '', ''], ['Medium', '', ''], ['Large', '', '']],
  note: null,
};
const HEAD_HINT = ['Size', 'Plant height', 'Pot width', 'Pot height', 'Weight', 'Fits pot'];

export function SizeGuideForm({ initial, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [columns, setColumns] = useState(initial?.columns ?? STARTER.columns);
  const [rows, setRows] = useState(initial?.rows ?? STARTER.rows);
  const [note, setNote] = useState(initial?.note ?? '');
  const [error, setError] = useState<string>();
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);

  const input = useMemo(() => cleanSizeGuide({ name, columns, rows, note: note || null }), [name, columns, rows, note]);
  const problems = useMemo(() => sizeGuideProblems(input), [input]);

  const setCell = (r: number, c: number, v: string) => setRows(rows.map((row, i) => (i === r ? row.map((x, k) => (k === c ? v : x)) : row)));
  const addColumn = () => {
    setColumns([...columns, '']);
    setRows(rows.map((r) => [...r, '']));
  };
  const removeColumn = (c: number) => {
    setColumns(columns.filter((_, k) => k !== c));
    setRows(rows.map((r) => r.filter((_, k) => k !== c)));
  };
  const moveRow = (r: number, d: -1 | 1) => {
    const next = [...rows];
    [next[r], next[r + d]] = [next[r + d], next[r]];
    setRows(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (problems.length) return;
    setSaving(true);
    setError(undefined);
    try {
      await onSubmit(input);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  };

  const title = initial ? `Edit “${initial.name}”` : 'New size guide';

  return (
    <Form onSubmit={handleSubmit} aria-label={title} noValidate>
      <FormTitle id="size-guide-form-title">{title}</FormTitle>
      <FormIntro>
        Make a chart once and pick it on every product it fits. Shoppers open it from a “Size guide” link next to the size
        choices. Name the first column’s rows like your product options (Small, Medium…) so the chosen size is highlighted.
      </FormIntro>

      <Field>
        <span>Name <Hint>(shoppers see it as the chart’s title)</Hint></span>
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={L.nameMax} placeholder="Plant sizes" autoFocus={!initial} />
      </Field>

      <Grid $cols={columns.length}>
        <span aria-hidden />
        {columns.map((c, k) => (
          <div key={k}>
            <Input value={c} maxLength={L.columnMax} placeholder={HEAD_HINT[k] ?? 'Heading'} aria-label={`Column ${k + 1} heading`}
              onChange={(e) => setColumns(columns.map((x, i) => (i === k ? e.target.value : x)))} />
            {k > 0 && columns.length > L.columnsMin && (
              <IconButton icon="close" size="sm" aria-label={`Remove column ${c || k + 1}`} onClick={() => removeColumn(k)} />
            )}
          </div>
        ))}
        {rows.map((r, i) => [
          <GridActions key={`a${i}`}>
            <IconButton icon="chevronUp" size="sm" aria-label={`Move row ${i + 1} up`} disabled={i === 0} onClick={() => moveRow(i, -1)} />
            <IconButton icon="chevronDown" size="sm" aria-label={`Move row ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => moveRow(i, 1)} />
          </GridActions>,
          ...r.map((cell, k) => (
            <div key={`${i}-${k}`}>
              <Input value={cell} maxLength={L.cellMax} aria-label={`Row ${i + 1}, ${columns[k] || `column ${k + 1}`}`}
                placeholder={k === 0 ? 'e.g. Medium' : 'e.g. 40–50 cm'} onChange={(e) => setCell(i, k, e.target.value)} />
              {k === r.length - 1 && (
                <IconButton icon="trash" size="sm" aria-label={`Remove row ${i + 1}`} disabled={rows.length === 1}
                  onClick={() => setRows(rows.filter((_, x) => x !== i))} />
              )}
            </div>
          )),
        ])}
      </Grid>
      <div>
        <Button type="button" variant="ghost" size="sm" startIcon="plus" onClick={() => setRows([...rows, columns.map(() => '')])} disabled={rows.length >= L.rowsMax}>
          Add row
        </Button>
        <Button type="button" variant="ghost" size="sm" startIcon="plus" onClick={addColumn} disabled={columns.length >= L.columnsMax}>
          Add column
        </Button>
      </div>

      <Field>
        <span>How to measure <Hint>(optional, under the chart)</Hint></span>
        <TextArea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={L.noteMax}
          placeholder="Plant height is measured from the bottom of the pot to the top of the leaves." />
      </Field>

      {input.rows.length > 0 && input.columns.every(Boolean) && (
        <Preview>
          <Hint>What shoppers see</Hint>
          <strong>{input.name || 'Size guide'}</strong>
          <SizeGuideTable guide={{ ...input, note: input.note ?? undefined }} />
        </Preview>
      )}

      {tried && problems.length > 0 && <Problems role="alert">{problems.map((p) => <li key={p}>{p}</li>)}</Problems>}
      {error && <FormError role="alert">{error}</FormError>}

      <FormActions>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Saving…' : initial ? 'Save changes' : 'Add size guide'}</Button>
      </FormActions>
    </Form>
  );
}
