import { AdminBundleItem, AdminProductRow, formatPrice, MediaVariant, PRODUCT_LIMITS } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { FormError, IconButton, Input, SearchInput, Select } from '@/components';
import { adminProductsApi } from '@/services';
import { Hint } from '../../../shared/AdminUi.style';
import { Finder, Item, Items, Name, Results, Thumb, Tools, Worth } from './BundleEditor.style';

const smallest = (v?: MediaVariant[]) => v?.[0]?.url;

/** Price of one line: the chosen variant, else the product's lowest price, times the quantity. */
export const bundleLinePrice = (b: AdminBundleItem) => {
  const unit = b.variantId ? b.variants.find((v) => v.id === b.variantId)?.price : Math.min(...b.variants.map((v) => v.price));
  return unit !== undefined && Number.isFinite(unit) ? unit * b.quantity : 0;
};

interface Props {
  items: AdminBundleItem[];
  onChange: (items: AdminBundleItem[]) => void;
  /** The bundle itself, never offered. */
  selfId?: string;
  showErrors?: boolean;
  disabled?: boolean;
  /** "companions": Frequently bought together — one of each, an exact option, at most 3, bundles allowed. */
  mode?: 'bundle' | 'companions';
}

/**
 * A bundle's "What's included": real products from the shop, each with an optional option and a quantity.
 * In companions mode, the products offered beside this one ("Frequently bought together").
 */
export function BundleEditor({ items, onChange, selfId, showErrors, disabled, mode = 'bundle' }: Props) {
  const companions = mode === 'companions';
  const max = companions ? PRODUCT_LIMITS.maxCompanions : PRODUCT_LIMITS.maxBundleItems;
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<AdminProductRow[]>();
  const [adding, setAdding] = useState<string>();
  const [error, setError] = useState<string>();

  // Search as the admin types (a short pause first).
  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) {
      setResults(undefined);
      return;
    }
    let live = true;
    const t = setTimeout(() => {
      adminProductsApi.list({ search: q, pageSize: 8 })
        .then((r) => live && setResults(r.items.filter((p) => p.id !== selfId)))
        .catch(() => live && setResults([]));
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [term, selfId]);

  const add = async (row: AdminProductRow) => {
    setAdding(row.id);
    setError(undefined);
    try {
      const p = await adminProductsApi.get(row.id);
      if (!companions && p.type === 'BUNDLE') {
        setError(`“${p.name}” is a bundle itself; bundles can't include bundles.`);
        return;
      }
      onChange([
        ...items,
        {
          productId: p.id,
          productName: p.name,
          status: p.status,
          thumbnail: row.thumbnail,
          variants: p.variants.map((v) => ({ id: v.id, name: v.name, price: v.price })),
          variantId: p.variants.length === 1 ? p.variants[0].id : null,
          quantity: 1,
        },
      ]);
      setTerm('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAdding(undefined);
    }
  };

  const set = (i: number, patch: Partial<AdminBundleItem>) => onChange(items.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const inBundle = new Set(items.map((b) => b.productId));
  const worth = items.reduce((n, b) => n + bundleLinePrice(b), 0);

  return (
    <div>
      {items.length > 0 && (
        <Items>
          {items.map((b, i) => {
            const optionBad = companions && !b.variantId && b.variants.length > 1;
            const qtyBad = !Number.isInteger(b.quantity) || b.quantity < 1 || b.quantity > PRODUCT_LIMITS.maxBundleQuantity;
            return (
              <Item key={`${b.productId}:${i}`} $noQuantity={companions}>
                <Thumb>{smallest(b.thumbnail) && <img src={smallest(b.thumbnail)} alt="" />}</Thumb>
                <Name>
                  <strong>{b.productName}</strong>
                  {b.status !== 'ACTIVE' && <small>{b.status === 'DRAFT' ? 'Draft' : 'Archived'}: shown without a link until it is on the store</small>}
                </Name>
                {b.variants.length > 1 ? (
                  <Select value={b.variantId ?? ''} onChange={(e) => set(i, { variantId: e.target.value || null })} aria-label={`Option of ${b.productName}`} aria-invalid={!!showErrors && optionBad} disabled={disabled}>
                    <option value="" disabled={companions}>{companions ? 'Choose an option' : 'Any option'}</option>
                    {b.variants.map((v) => <option key={v.id} value={v.id}>{v.name} · {formatPrice(v.price)}</option>)}
                  </Select>
                ) : (
                  <Hint>{b.variants[0] ? formatPrice(b.variants[0].price) : ''}</Hint>
                )}
                {!companions && <Input
                  type="number"
                  min={1}
                  max={PRODUCT_LIMITS.maxBundleQuantity}
                  value={Number.isNaN(b.quantity) ? '' : b.quantity}
                  onChange={(e) => set(i, { quantity: e.target.value === '' ? NaN : Number(e.target.value) })}
                  aria-label={`How many ${b.productName}`}
                  aria-invalid={!!showErrors && qtyBad}
                  disabled={disabled}
                />}
                <Tools>
                  <IconButton icon="chevronUp" size="sm" aria-label={`Move ${b.productName} up`} disabled={disabled || i === 0} onClick={() => move(i, -1)} />
                  <IconButton icon="chevronDown" size="sm" aria-label={`Move ${b.productName} down`} disabled={disabled || i === items.length - 1} onClick={() => move(i, 1)} />
                  <IconButton icon="trash" size="sm" aria-label={`Take ${b.productName} out`} disabled={disabled} onClick={() => onChange(items.filter((_, j) => j !== i))} />
                </Tools>
              </Item>
            );
          })}
        </Items>
      )}

      {items.length < max ? (
        <Finder>
          <SearchInput
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search your products to add…"
            aria-label={companions ? 'Search products to offer with this one' : 'Search products to add to the bundle'}
            disabled={disabled}
          />
          {results && (
            <Results role="listbox" aria-label="Products to add">
              {results.length === 0 && <li><p>No product matches “{term.trim()}”.</p></li>}
              {results.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => add(r)} disabled={inBundle.has(r.id) || adding === r.id}>
                    {smallest(r.thumbnail) ? <img src={smallest(r.thumbnail)} alt="" /> : <span />}
                    <span>{r.name}</span>
                    <span>{inBundle.has(r.id) ? 'Added' : adding === r.id ? 'Adding…' : r.price !== undefined ? formatPrice(r.price) : ''}</span>
                  </button>
                </li>
              ))}
            </Results>
          )}
        </Finder>
      ) : (
        <Hint>{companions ? `That's the most products to offer together (${max}).` : `That's the most products a bundle can hold (${max}).`}</Hint>
      )}
      {error && <FormError role="alert">{error}</FormError>}
      {!companions && items.length > 0 && (
        <Worth>Bought separately: <strong>{formatPrice(worth)}</strong>. Price the bundle below this to show shoppers what they save.</Worth>
      )}
    </div>
  );
}
