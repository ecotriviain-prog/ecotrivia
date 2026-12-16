import type { DeliveryCharges, DeliveryPlan, StoreSettingsInput } from '../types/settings';
import { EMAIL_PATTERN, MOBILE_PATTERN, PHONE_PATTERN, PIN_PATTERN, PIN_PREFIX_PATTERN, SETTINGS_LIMITS as L } from '../types/settings';

/** Delivery fee for items worth `subtotal` (an empty cart pays nothing). */
export const deliveryFee = (c: DeliveryCharges, subtotal: number) =>
  subtotal === 0 || (c.freeOver !== undefined && subtotal >= c.freeOver) ? 0 : c.fee;

/** Splits "560, 561 562" into clean prefixes. */
export const parsePrefixes = (text: string) => [...new Set(text.split(/[\s,;]+/).map((p) => p.trim()).filter(Boolean))];

const DAY = 86_400_000;
/** India-time calendar date + hour for an instant. */
const indiaNow = (now: Date) => {
  const ist = new Date(now.getTime() + 330 * 60_000); // UTC+5:30, no daylight saving
  return { day: Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()), hour: ist.getUTCHours() };
};
const weekday = (day: number) => new Date(day).getUTCDay();
const iso = (day: number) => new Date(day).toISOString().slice(0, 10);

export interface DeliveryEstimate {
  /** Zone label, or "Rest of India". */
  zone: string;
  /** Dispatch day and delivery window, YYYY-MM-DD (India dates). */
  dispatchOn: string;
  from: string;
  to: string;
}

/** Which zone a PIN falls in (longest matching prefix wins). */
export function zoneFor(plan: DeliveryPlan, pin: string) {
  let best: { label: string; minDays: number; maxDays: number; len: number } | undefined;
  for (const z of plan.zones) {
    for (const p of z.prefixes) {
      if (pin.startsWith(p) && p.length > (best?.len ?? 0)) best = { ...z, len: p.length };
    }
  }
  return best ?? { label: 'Rest of India', ...plan.rest };
}

/**
 * When an order placed `now` for this PIN should arrive. Dispatch waits for the cut-off and
 * the team's dispatch days; couriers don't deliver on Sundays, so a window ending on one moves on a day.
 */
export function estimateDelivery(plan: DeliveryPlan, pin: string, now = new Date()): DeliveryEstimate | undefined {
  if (!PIN_PATTERN.test(pin) || !plan.shipDays.length) return undefined;
  const { day: today, hour } = indiaNow(now);
  const ships = (d: number) => plan.shipDays.includes(weekday(d));
  let dispatch = hour < plan.cutoffHour ? today : today + DAY;
  while (!ships(dispatch)) dispatch += DAY;
  for (let left = plan.dispatchDays; left > 0; ) {
    dispatch += DAY;
    if (ships(dispatch)) left--;
  }
  const zone = zoneFor(plan, pin);
  const skipSunday = (d: number) => (weekday(d) === 0 ? d + DAY : d);
  return {
    zone: zone.label,
    dispatchOn: iso(dispatch),
    from: iso(skipSunday(dispatch + zone.minDays * DAY)),
    to: iso(skipSunday(dispatch + zone.maxDays * DAY)),
  };
}

/** "Tue, 9 Dec" (or "Tue, 9 Dec – Fri, 12 Dec"). */
export const formatDeliveryDay = (isoDay: string) =>
  new Date(`${isoDay}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
export const formatDeliveryWindow = (e: Pick<DeliveryEstimate, 'from' | 'to'>) =>
  e.from === e.to ? formatDeliveryDay(e.from) : `${formatDeliveryDay(e.from)} – ${formatDeliveryDay(e.to)}`;

const wholeIn = (n: unknown, min: number, max: number) => Number.isInteger(n) && (n as number) >= min && (n as number) <= max;

/** Every problem with settings an admin is about to save (empty = fine). Shared by the form and the API. */
export function settingsProblems(s: StoreSettingsInput): string[] {
  const out: string[] = [];
  const d = s.delivery;
  if (!(d.fee >= 0 && d.fee <= L.feeMax) || Math.round(d.fee * 100) !== d.fee * 100) out.push(`Delivery fee: ₹0 to ₹${L.feeMax}`);
  if (d.freeOver !== undefined && !(d.freeOver >= 1 && d.freeOver <= L.freeOverMax)) out.push(`Free delivery from: ₹1 to ₹${L.freeOverMax.toLocaleString('en-IN')}`);

  const p = s.plan;
  if (!wholeIn(p.dispatchDays, 0, L.dispatchDaysMax)) out.push(`Dispatch: 0 to ${L.dispatchDaysMax} working days`);
  if (!wholeIn(p.cutoffHour, 0, 23)) out.push('Cut-off: an hour from 0 to 23');
  if (!p.shipDays.length || p.shipDays.some((x) => !wholeIn(x, 0, 6)) || new Set(p.shipDays).size !== p.shipDays.length) {
    out.push('Dispatch days: pick at least one day of the week');
  }
  if (p.zones.length > L.zonesMax) out.push(`At most ${L.zonesMax} zones`);
  const seen = new Map<string, string>();
  for (const [i, z] of p.zones.entries()) {
    const name = z.label.trim() || `Zone ${i + 1}`;
    if (!z.label.trim() || z.label.length > L.zoneLabelMax) out.push(`Zone ${i + 1}: a name up to ${L.zoneLabelMax} characters`);
    if (z.prefixes.length > L.prefixesMax) out.push(`${name}: at most ${L.prefixesMax} PIN beginnings`);
    const bad = z.prefixes.filter((x) => !PIN_PREFIX_PATTERN.test(x));
    if (bad.length) out.push(`${name}: “${bad.slice(0, 3).join('”, “')}” isn’t the start of a PIN (2–6 digits, not starting with 0)`);
    for (const x of z.prefixes) {
      if (seen.has(x) && seen.get(x) !== name) out.push(`PIN beginning ${x} is in both ${seen.get(x)} and ${name}`);
      seen.set(x, name);
    }
  }
  for (const [name, r] of [...p.zones.map((z, i) => [z.label.trim() || `Zone ${i + 1}`, z] as const), ['Rest of India', p.rest] as const]) {
    if (!wholeIn(r.minDays, 1, L.travelDaysMax) || !wholeIn(r.maxDays, 1, L.travelDaysMax) || r.minDays > r.maxDays) {
      out.push(`${name}: days from 1 to ${L.travelDaysMax}, the first no more than the second`);
    }
  }
  if (s.returnsDays !== null && !wholeIn(s.returnsDays, 1, L.returnsDaysMax)) out.push(`Returns: 1 to ${L.returnsDaysMax} days`);
  if (!wholeIn(s.returnFee, 0, L.returnFeeMax)) out.push(`Return fee: ₹0 to ₹${L.returnFeeMax}, whole rupees`);
  if (s.guaranteeDays !== null && !wholeIn(s.guaranteeDays, 1, L.guaranteeDaysMax)) out.push(`Plant guarantee: 1 to ${L.guaranteeDaysMax} days to report`);
  const c = s.support;
  if (c.whatsapp !== undefined && !MOBILE_PATTERN.test(c.whatsapp)) out.push('WhatsApp: a 10-digit Indian mobile number');
  if (c.phone !== undefined && !PHONE_PATTERN.test(c.phone)) out.push('Phone: 10 digits with the area code');
  if (c.email !== undefined && (c.email.length > L.supportEmailMax || !EMAIL_PATTERN.test(c.email))) out.push('Support email: a full email address');
  if (c.hours !== undefined && c.hours.length > L.supportHoursMax) out.push(`Support hours: up to ${L.supportHoursMax} characters`);
  if (c.hours !== undefined && !c.whatsapp && !c.phone && !c.email) out.push('Support hours: add a WhatsApp number, phone or email too');
  return out;
}
