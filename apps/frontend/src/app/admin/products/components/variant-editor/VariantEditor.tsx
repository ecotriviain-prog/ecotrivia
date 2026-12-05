import { PRODUCT_LIMITS } from '@ecotrivia/shared-utility';
import { Fragment, useState } from 'react';
import { Button, IconButton, Input, Select } from '@/components';
import { Hint } from '../../../shared/AdminUi.style';
import { OptionsEditor } from '../options-editor';
import { comboId, OptionDraft, PricingDraft, syncVariants, VariantDraft, variantLabel, variantProblems } from './pricing';
import { Bulk, BulkTitle, Dot, Money, RowTools, Rows, Section, Sub, VariantName } from './VariantEditor.style';

export * from './pricing';

interface Props {
  value: PricingDraft;
  onChange: (value: PricingDraft) => void;
  /** The product's photos in order, for "show this photo" per variant. */
  photos: { id: string; alt: string }[];
  showErrors?: boolean;
  disabled?: boolean;
}

/**
 * Options and prices. Without options there is one price row; with options (Size × Colour …)
 * there is a row per combination, each with its own price, stock, SKU and photo.
 */
export function VariantEditor({ value, onChange, photos, showErrors, disabled }: Props) {
  const { options, variants, excluded } = value;
  const hasOptions = options.length > 0;
  const [bulk, setBulk] = useState({ scope: '', price: '', compareAtPrice: '', stock: '' });

  const setRow = (key: string, patch: Partial<VariantDraft>) =>
    onChange({ ...value, variants: variants.map((v) => (v.key === key ? { ...v, ...patch } : v)) });

  /** New options → new rows. Asks first when rows with a price would disappear. */
  const changeOptions = (next: OptionDraft[]) => {
    // Drop removed values from the "removed on purpose" list too.
    const valueKeys = new Set(next.flatMap((o) => o.values.map((v) => v.key)));
    const keptExcluded = excluded.filter((c) => c.split('|').every((k) => valueKeys.has(k)) && c.split('|').length === next.length);
    const rows = syncVariants(next, variants, keptExcluded);
    const kept = new Set(rows.map((r) => r.key));
    const lost = variants.filter((v) => !kept.has(v.key) && (v.id || v.price.trim()));
    if (lost.length && !window.confirm(`This removes ${lost.length} priced variant${lost.length === 1 ? '' : 's'} (e.g. “${variantLabel(value, lost[0])}”). Continue?`)) return;
    onChange({ options: next, variants: rows, excluded: keptExcluded });
  };

  const removeRow = (v: VariantDraft) =>
    onChange({ ...value, variants: variants.filter((x) => x.key !== v.key), excluded: [...excluded, comboId(v.values)] });
  const restore = () => onChange({ ...value, excluded: [], variants: syncVariants(options, variants, []) });

  const scopes = options.flatMap((o, i) => o.values.map((v) => ({ id: `${i}:${v.key}`, label: `${o.name.trim() || `Option ${i + 1}`}: ${v.name.trim() || '…'}` })));
  const applyBulk = () => {
    const [i, key] = bulk.scope ? bulk.scope.split(':') : [];
    const patch: Partial<VariantDraft> = {};
    if (bulk.price.trim()) patch.price = bulk.price.trim();
    if (bulk.compareAtPrice.trim()) patch.compareAtPrice = bulk.compareAtPrice.trim();
    if (bulk.stock.trim()) patch.stock = bulk.stock.trim();
    onChange({ ...value, variants: variants.map((v) => (!bulk.scope || v.values[Number(i)] === key ? { ...v, ...patch } : v)) });
  };

  const tooMany = variants.length > PRODUCT_LIMITS.maxVariants;

  return (
    <div>
      <OptionsEditor options={options} onChange={changeOptions} showErrors={showErrors} disabled={disabled} />

      {hasOptions && <Section>{variants.length} variant{variants.length === 1 ? '' : 's'}</Section>}
      {tooMany && <Sub $tone="error">At most {PRODUCT_LIMITS.maxVariants} variants: remove some values or rows.</Sub>}

      {variants.length > 1 && (
        <Bulk aria-label="Set many at once">
          <BulkTitle>Set many at once <span>· fill in what you want to change, then Apply (blank boxes are left as they are)</span></BulkTitle>
          <label>
            Fill in for
            <Select value={bulk.scope} onChange={(e) => setBulk({ ...bulk, scope: e.target.value })} disabled={disabled}>
              <option value="">All variants</option>
              {scopes.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </Select>
          </label>
          <label>Price<Money><Input inputMode="decimal" value={bulk.price} onChange={(e) => setBulk({ ...bulk, price: e.target.value })} disabled={disabled} /></Money></label>
          <label>Original<Money><Input inputMode="decimal" value={bulk.compareAtPrice} onChange={(e) => setBulk({ ...bulk, compareAtPrice: e.target.value })} disabled={disabled} /></Money></label>
          <label>Stock<Input id="bulk-stock" inputMode="numeric" value={bulk.stock} onChange={(e) => setBulk({ ...bulk, stock: e.target.value })} disabled={disabled} /></label>
          <Button type="button" variant="outlined" onClick={applyBulk} disabled={disabled || !(bulk.price.trim() || bulk.compareAtPrice.trim() || bulk.stock.trim())}>
            Apply
          </Button>
        </Bulk>
      )}

      <Rows>
        <thead>
          <tr>
            {hasOptions && <th>Variant</th>}
            <th style={{ width: hasOptions ? '14%' : undefined }}>Price</th>
            <th style={{ width: hasOptions ? '14%' : undefined }}>{hasOptions ? 'Original' : <>Original price <Hint>(optional)</Hint></>}</th>
            <th style={{ width: hasOptions ? '10%' : '15%' }}>Stock</th>
            <th style={{ width: hasOptions ? '14%' : undefined }}>{hasOptions ? 'SKU' : <>SKU <Hint>(optional)</Hint></>}</th>
            {hasOptions && <th style={{ width: '15%' }}>Photo</th>}
            {hasOptions && <th aria-label="Remove" style={{ width: '40px' }} />}
          </tr>
        </thead>
        <tbody>
          {variants.map((v) => {
            const p = showErrors ? variantProblems(v) : {};
            const price = Number(v.price);
            const was = Number(v.compareAtPrice);
            const off = v.compareAtPrice && was > price && price > 0 ? Math.floor(((was - price) * 100) / was) : 0;
            const stock = Number(v.stock);
            const label = variantLabel(value, v);
            const aria = (what: string) => (hasOptions ? `${what} of ${label}` : what);
            return (
              <tr key={v.key}>
                {hasOptions && (
                  <td>
                    <VariantName>
                      <span>
                        {v.values.map((k, i) => {
                          const ov = options[i]?.values.find((x) => x.key === k);
                          return (
                            <Fragment key={k}>
                              {i > 0 && <i aria-hidden>/</i>}
                              {options[i]?.swatches && ov && <Dot $color={ov.color} aria-hidden />}
                              {ov?.name.trim() || '…'}
                            </Fragment>
                          );
                        })}
                      </span>
                    </VariantName>
                  </td>
                )}
                <td>
                  <Money>
                    <Input inputMode="decimal" value={v.price} onChange={(e) => setRow(v.key, { price: e.target.value })} placeholder="499"
                      aria-label={aria('Price')} aria-invalid={!!p.price} disabled={disabled} />
                  </Money>
                  <Sub $tone="error">{p.price}</Sub>
                </td>
                <td>
                  <Money>
                    <Input inputMode="decimal" value={v.compareAtPrice} onChange={(e) => setRow(v.key, { compareAtPrice: e.target.value })} placeholder="—"
                      aria-label={aria('Original price')} aria-invalid={!!p.compareAtPrice} disabled={disabled} />
                  </Money>
                  <Sub $tone={p.compareAtPrice ? 'error' : 'ok'}>{p.compareAtPrice ?? (off ? `Shows “${off}% off”` : '')}</Sub>
                </td>
                <td>
                  <Input inputMode="numeric" value={v.stock} onChange={(e) => setRow(v.key, { stock: e.target.value })}
                    aria-label={aria('Stock')} aria-invalid={!!p.stock} disabled={disabled} />
                  <Sub $tone={p.stock ? 'error' : stock === 0 ? 'error' : stock <= PRODUCT_LIMITS.lowStock ? 'warn' : 'ok'}>
                    {p.stock ?? (v.stock.trim() === '' ? '' : stock === 0 ? 'Out of stock' : stock <= PRODUCT_LIMITS.lowStock ? 'Low stock' : '')}
                  </Sub>
                </td>
                <td>
                  <Input value={v.sku} onChange={(e) => setRow(v.key, { sku: e.target.value })} placeholder="SNK-PLT-S" maxLength={48}
                    aria-label={aria('SKU')} aria-invalid={!!p.sku} disabled={disabled} />
                  <Sub $tone="error">{p.sku}</Sub>
                </td>
                {hasOptions && (
                  <td>
                    <Select value={photos.some((ph) => ph.id === v.imageId) ? v.imageId : ''} onChange={(e) => setRow(v.key, { imageId: e.target.value })}
                      aria-label={aria('Photo')} disabled={disabled || !photos.length}>
                      <option value="">{photos.length ? 'Main' : 'No photos'}</option>
                      {photos.map((ph, n) => <option key={ph.id} value={ph.id} title={ph.alt}>Photo {n + 1}</option>)}
                    </Select>
                  </td>
                )}
                {hasOptions && (
                  <td>
                    <RowTools>
                      <IconButton icon="trash" size="sm" aria-label={`Don't sell ${label}`} title="Not sold in this combination"
                        disabled={disabled || variants.length === 1} onClick={() => removeRow(v)} />
                    </RowTools>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </Rows>

      {excluded.length > 0 && (
        <Button type="button" variant="ghost" size="sm" startIcon="plus" onClick={restore} disabled={disabled}>
          Add back {excluded.length} removed combination{excluded.length === 1 ? '' : 's'}
        </Button>
      )}
    </div>
  );
}
