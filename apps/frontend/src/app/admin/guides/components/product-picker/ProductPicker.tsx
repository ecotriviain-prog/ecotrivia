import { AdminGuideProduct, AdminProductRow, formatPrice, MediaVariant } from '@ecotrivia/shared-utility';
import { useEffect, useState } from 'react';
import { IconButton, SearchInput } from '@/components';
import { adminProductsApi } from '@/services';
import { Hint } from '../../../shared/AdminUi.style';
import { Finder, Items, Name, Results, Thumb, Tools } from '../../../products/components/bundle-editor/BundleEditor.style';
import { Item } from './ProductPicker.style';

const smallest = (v?: MediaVariant[]) => v?.[0]?.url;

interface Props {
  items: AdminGuideProduct[];
  onChange: (items: AdminGuideProduct[]) => void;
  max: number;
  disabled?: boolean;
}

/** Products a guide recommends: search the shop, add, order and remove. */
export function ProductPicker({ items, onChange, max, disabled }: Props) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<AdminProductRow[]>();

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
        .then((r) => live && setResults(r.items))
        .catch(() => live && setResults([]));
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [term]);

  const added = new Set(items.map((p) => p.productId));
  const add = (r: AdminProductRow) => {
    onChange([...items, { productId: r.id, name: r.name, status: r.status, thumbnail: r.thumbnail ?? [] }]);
    setTerm('');
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };

  return (
    <div>
      {items.length > 0 && (
        <Items>
          {items.map((p, i) => (
            <Item key={p.productId}>
              <Thumb>{smallest(p.thumbnail) && <img src={smallest(p.thumbnail)} alt="" />}</Thumb>
              <Name>
                <strong>{p.name}</strong>
                {p.status !== 'ACTIVE' && <small>{p.status === 'DRAFT' ? 'Draft' : 'Archived'}: not shown until it is on the store</small>}
              </Name>
              <Tools>
                <IconButton icon="chevronUp" size="sm" aria-label={`Move ${p.name} up`} disabled={disabled || i === 0} onClick={() => move(i, -1)} />
                <IconButton icon="chevronDown" size="sm" aria-label={`Move ${p.name} down`} disabled={disabled || i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton icon="trash" size="sm" aria-label={`Remove ${p.name}`} disabled={disabled} onClick={() => onChange(items.filter((_, j) => j !== i))} />
              </Tools>
            </Item>
          ))}
        </Items>
      )}
      {items.length < max ? (
        <Finder>
          <SearchInput
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search your products to recommend…"
            aria-label="Search products to recommend in this guide"
            disabled={disabled}
          />
          {results && (
            <Results role="listbox" aria-label="Products to add">
              {results.length === 0 && <li><p>No product matches “{term.trim()}”.</p></li>}
              {results.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => add(r)} disabled={added.has(r.id)}>
                    {smallest(r.thumbnail) ? <img src={smallest(r.thumbnail)} alt="" /> : <span />}
                    <span>{r.name}</span>
                    <span>{added.has(r.id) ? 'Added' : r.price !== undefined ? formatPrice(r.price) : ''}</span>
                  </button>
                </li>
              ))}
            </Results>
          )}
        </Finder>
      ) : (
        <Hint>That's the most products a guide can recommend ({max}).</Hint>
      )}
    </div>
  );
}
