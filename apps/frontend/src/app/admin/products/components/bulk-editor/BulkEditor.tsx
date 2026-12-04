import { BULK_LIMITS, BulkPricing, cleanBulkPricing, formatPrice, tierUnitPrice } from '@ecotrivia/shared-utility';
import { Button, FormError, IconButton, Input, Switch } from '@/components';
import { Bands, Body, Label, Note, Perks, UnitPrice } from './BulkEditor.style';

export interface BulkTierDraft {
  key: string;
  min: string;
  /** '' = "and more" (last band only). */
  max: string;
  percentOff: string;
}

export interface BulkDraft {
  on: boolean;
  tiers: BulkTierDraft[];
  /** Always maxPerks boxes; blanks are dropped on save. */
  perks: string[];
}

const tierDraft = (min = '', max = '', percentOff = ''): BulkTierDraft => ({ key: crypto.randomUUID(), min, max, percentOff });
const perkBoxes = (perks: string[] = []) => Array.from({ length: BULK_LIMITS.maxPerks }, (_, i) => perks[i] ?? '');

export const toBulkDraft = (b?: BulkPricing): BulkDraft =>
  b
    ? { on: true, tiers: b.tiers.map((t) => tierDraft(String(t.min), t.max === null ? '' : String(t.max), String(t.percentOff))), perks: perkBoxes(b.perks) }
    : { on: false, tiers: [tierDraft()], perks: perkBoxes() };

/** The saved value (null when off) and, when it can't be saved, why. */
export function fromBulkDraft(d: BulkDraft): { value: BulkPricing | null; error?: string } {
  if (!d.on) return { value: null };
  const num = (s: string) => (s.trim() === '' ? NaN : Number(s));
  const tiers = d.tiers.map((t) => ({ min: num(t.min), max: t.max.trim() === '' ? null : num(t.max), percentOff: t.percentOff.trim() === '' ? 0 : num(t.percentOff) }));
  const { value, error } = cleanBulkPricing({ tiers, perks: d.perks });
  return { value: value ?? null, error };
}

interface Props {
  draft: BulkDraft;
  onChange: (d: BulkDraft) => void;
  /** The cheapest option's price, to show each band's price per unit. */
  price?: number;
  showErrors?: boolean;
  disabled?: boolean;
}

/**
 * Corporate gifting: quantity bands with their % off, and perk chips. When on, the product page
 * shows a quote request and a call-back form instead of Add to cart.
 */
export function BulkEditor({ draft, onChange, price, showErrors, disabled }: Props) {
  const set = (patch: Partial<BulkDraft>) => onChange({ ...draft, ...patch });
  const setTier = (i: number, patch: Partial<BulkTierDraft>) => set({ tiers: draft.tiers.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  const { error } = fromBulkDraft(draft);
  const addBand = () => {
    const last = draft.tiers[draft.tiers.length - 1];
    const from = last && Number(last.max) > 0 ? String(Number(last.max) + 1) : '';
    set({ tiers: [...draft.tiers, tierDraft(from)] });
  };

  return (
    <div>
      <Switch checked={draft.on} onChange={(on) => set({ on })} disabled={disabled} label="Sell in bulk only, by quote request" />
      {draft.on && (
        <Body>
          <div>
            <Label>Quantity bands</Label>
            <Bands>
              <thead>
                <tr><th>From</th><th>To</th><th>% off</th><th>Price a unit</th><th /></tr>
              </thead>
              <tbody>
                {draft.tiers.map((t, i) => {
                  const pct = Number(t.percentOff) || 0;
                  return (
                    <tr key={t.key}>
                      <td><Input type="number" min={1} inputMode="numeric" value={t.min} onChange={(e) => setTier(i, { min: e.target.value })} aria-label={`Band ${i + 1} from`} placeholder="30" disabled={disabled} /></td>
                      <td><Input type="number" min={1} inputMode="numeric" value={t.max} onChange={(e) => setTier(i, { max: e.target.value })} aria-label={`Band ${i + 1} to`} placeholder={i === draft.tiers.length - 1 ? 'and more' : '50'} disabled={disabled} /></td>
                      <td><Input type="number" min={0} max={BULK_LIMITS.maxPercentOff} inputMode="numeric" value={t.percentOff} onChange={(e) => setTier(i, { percentOff: e.target.value })} aria-label={`Band ${i + 1} percent off`} placeholder="0" disabled={disabled} /></td>
                      <td><UnitPrice>{price ? formatPrice(tierUnitPrice(price, { min: 1, max: null, percentOff: pct })) : '–'}</UnitPrice></td>
                      <td>
                        <IconButton icon="trash" size="sm" aria-label={`Remove band ${i + 1}`} disabled={disabled || draft.tiers.length === 1} onClick={() => set({ tiers: draft.tiers.filter((_, j) => j !== i) })} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Bands>
            {draft.tiers.length < BULK_LIMITS.maxTiers && (
              <Button type="button" variant="outlined" size="sm" startIcon="plus" disabled={disabled} onClick={addBand}>Add band</Button>
            )}
            <Note>The first band's “from” is the minimum order. Leave the last band's “to” empty for “and more”. Prices are worked out from the cheapest option.</Note>
          </div>

          <div>
            <Label>Perks (optional)</Label>
            <Perks>
              {draft.perks.map((p, i) => (
                <Input key={i} value={p} maxLength={BULK_LIMITS.perkMax} onChange={(e) => set({ perks: draft.perks.map((x, j) => (j === i ? e.target.value : x)) })}
                  placeholder={['GST invoice available', 'Your logo on the pot', '', ''][i]} aria-label={`Perk ${i + 1}`} disabled={disabled} />
              ))}
            </Perks>
            <Note>Small chips under the quote button. Only list what you really offer.</Note>
          </div>

          {showErrors && error && <FormError role="alert">{error}</FormError>}
        </Body>
      )}
    </div>
  );
}
