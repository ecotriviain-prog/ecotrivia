import { PRODUCT_LIMITS } from '@ecotrivia/shared-utility';
import { Button, IconButton, Input, Switch } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { LabelField, Money, RowTools, Rows, Sub, Top } from './VariantEditor.style';

/** A variant as the form edits it: numbers stay strings until saved, so boxes can be empty. */
export interface VariantDraft {
  /** React key; the saved id when there is one. */
  key: string;
  id?: string;
  name: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  stock: string;
}

export const newVariantDraft = (name = ''): VariantDraft => ({
  key: crypto.randomUUID(),
  name,
  sku: '',
  price: '',
  compareAtPrice: '',
  stock: '0',
});

/** Problems with one row, by field; empty when it can be saved. */
export function variantProblems(v: VariantDraft, hasOptions: boolean): Partial<Record<keyof VariantDraft, string>> {
  const out: Partial<Record<keyof VariantDraft, string>> = {};
  const price = Number(v.price);
  if (hasOptions && !v.name.trim()) out.name = 'Name it';
  if (!v.price.trim() || !(price >= 1)) out.price = 'At least ₹1';
  else if (!/^\d+(\.\d{1,2})?$/.test(v.price.trim())) out.price = 'Up to 2 decimals';
  if (v.compareAtPrice.trim()) {
    const was = Number(v.compareAtPrice);
    if (!(was > price)) out.compareAtPrice = 'Must be higher than the price';
  }
  if (!/^\d+$/.test(v.stock.trim())) out.stock = 'Whole number';
  if (v.sku.trim() && !/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/.test(v.sku.trim())) out.sku = 'Letters, numbers . - _';
  return out;
}

interface Props {
  hasOptions: boolean;
  onHasOptionsChange: (on: boolean) => void;
  optionLabel: string;
  onOptionLabelChange: (label: string) => void;
  variants: VariantDraft[];
  onChange: (variants: VariantDraft[]) => void;
  showErrors?: boolean;
  disabled?: boolean;
}

/**
 * Prices and stock. A simple product has one row; turning on options (sizes, colours, pack sizes…)
 * gives each option its own name, price, stock and SKU.
 */
export function VariantEditor({
  hasOptions,
  onHasOptionsChange,
  optionLabel,
  onOptionLabelChange,
  variants,
  onChange,
  showErrors,
  disabled,
}: Props) {
  const set = (index: number, patch: Partial<VariantDraft>) =>
    onChange(variants.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  const move = (index: number, delta: -1 | 1) => {
    const next = [...variants];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    onChange(next);
  };

  const toggle = (on: boolean) => {
    if (!on && variants.length > 1) {
      const keep = variants[0].name || 'the first option';
      if (!window.confirm(`Turn options off? Only “${keep}” is kept, with its price and stock; the other options are removed when you save.`)) return;
      onChange([variants[0]]);
    }
    onHasOptionsChange(on);
  };

  return (
    <div>
      <Top>
        <Switch
          checked={hasOptions}
          onChange={toggle}
          disabled={disabled}
          label="This product comes in options (sizes, colours, pack sizes…)"
        />
        {hasOptions && (
          <LabelField>
            <span>Options are <Hint>(shown above the choices)</Hint></span>
            <Input
              value={optionLabel}
              onChange={(e) => onOptionLabelChange(e.target.value)}
              placeholder="Pot size"
              maxLength={PRODUCT_LIMITS.optionLabelMax}
              disabled={disabled}
            />
          </LabelField>
        )}
      </Top>

      <Rows>
        <thead>
          <tr>
            {hasOptions && <th>Option</th>}
            <th style={{ width: hasOptions ? '15%' : undefined }}>Price</th>
            <th style={{ width: hasOptions ? '19%' : undefined }}>Original price <Hint>(optional)</Hint></th>
            <th style={{ width: hasOptions ? '11%' : '15%' }}>Stock</th>
            <th style={{ width: hasOptions ? '17%' : undefined }}>SKU <Hint>(optional)</Hint></th>
            {hasOptions && <th aria-label="Order and remove" style={{ width: '104px' }} />}
          </tr>
        </thead>
        <tbody>
          {variants.map((v, i) => {
            const p = showErrors ? variantProblems(v, hasOptions) : {};
            const price = Number(v.price);
            const was = Number(v.compareAtPrice);
            const off = v.compareAtPrice && was > price && price > 0 ? Math.floor(((was - price) * 100) / was) : 0;
            const stock = Number(v.stock);
            const label = v.name.trim() || `option ${i + 1}`;
            return (
              <tr key={v.key}>
                {hasOptions && (
                  <td>
                    <Input
                      value={v.name}
                      onChange={(e) => set(i, { name: e.target.value })}
                      placeholder={['Small', 'Medium', 'Large'][i] ?? 'Option name'}
                      maxLength={PRODUCT_LIMITS.variantNameMax}
                      aria-label={`Option ${i + 1} name`}
                      aria-invalid={!!p.name}
                      disabled={disabled}
                    />
                    <Sub $tone="error">{p.name}</Sub>
                  </td>
                )}
                <td>
                  <Money>
                    <Input
                      inputMode="decimal"
                      value={v.price}
                      onChange={(e) => set(i, { price: e.target.value })}
                      placeholder="499"
                      aria-label={hasOptions ? `Price of ${label}` : 'Price'}
                      aria-invalid={!!p.price}
                      disabled={disabled}
                    />
                  </Money>
                  <Sub $tone="error">{p.price}</Sub>
                </td>
                <td>
                  <Money>
                    <Input
                      inputMode="decimal"
                      value={v.compareAtPrice}
                      onChange={(e) => set(i, { compareAtPrice: e.target.value })}
                      placeholder="—"
                      aria-label={hasOptions ? `Original price of ${label}` : 'Original price'}
                      aria-invalid={!!p.compareAtPrice}
                      disabled={disabled}
                    />
                  </Money>
                  <Sub $tone={p.compareAtPrice ? 'error' : 'ok'}>{p.compareAtPrice ?? (off ? `Shows “${off}% off”` : '')}</Sub>
                </td>
                <td>
                  <Input
                    inputMode="numeric"
                    value={v.stock}
                    onChange={(e) => set(i, { stock: e.target.value })}
                    aria-label={hasOptions ? `Stock of ${label}` : 'Stock'}
                    aria-invalid={!!p.stock}
                    disabled={disabled}
                  />
                  <Sub $tone={p.stock ? 'error' : stock === 0 ? 'error' : stock <= PRODUCT_LIMITS.lowStock ? 'warn' : 'ok'}>
                    {p.stock ?? (v.stock.trim() === '' ? '' : stock === 0 ? 'Out of stock' : stock <= PRODUCT_LIMITS.lowStock ? 'Low stock' : '')}
                  </Sub>
                </td>
                <td>
                  <Input
                    value={v.sku}
                    onChange={(e) => set(i, { sku: e.target.value })}
                    placeholder="SNK-PLT-S"
                    maxLength={48}
                    aria-label={hasOptions ? `SKU of ${label}` : 'SKU'}
                    aria-invalid={!!p.sku}
                    disabled={disabled}
                  />
                  <Sub $tone="error">{p.sku}</Sub>
                </td>
                {hasOptions && (
                  <td>
                    <RowTools>
                      <IconButton icon="chevronUp" size="sm" aria-label={`Move ${label} up`} disabled={disabled || i === 0} onClick={() => move(i, -1)} />
                      <IconButton icon="chevronDown" size="sm" aria-label={`Move ${label} down`} disabled={disabled || i === variants.length - 1} onClick={() => move(i, 1)} />
                      <IconButton
                        icon="trash"
                        size="sm"
                        aria-label={`Remove ${label}`}
                        disabled={disabled || variants.length === 1}
                        onClick={() => onChange(variants.filter((_, j) => j !== i))}
                      />
                    </RowTools>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </Rows>

      {hasOptions && variants.length < PRODUCT_LIMITS.maxVariants && (
        <Button
          type="button"
          variant="outlined"
          size="sm"
          startIcon="plus"
          disabled={disabled}
          onClick={() => onChange([...variants, newVariantDraft()])}
        >
          Add option
        </Button>
      )}
    </div>
  );
}
