/**
 * Size guides: shared charts (e.g. "Plant sizes", "Ceramic pots") made once on the admin
 * Size guides page and picked on each product. Shoppers open them from a "Size guide" link.
 */

export interface SizeGuide {
  id: string;
  /** Shown to shoppers as the chart's title. */
  name: string;
  /** Column headings, e.g. Size, Plant height, Pot width. */
  columns: string[];
  /** Each row has one cell per column; the first cell names the row (e.g. Medium). */
  rows: string[][];
  /** How to measure, e.g. "Height is measured from the bottom of the pot." */
  note?: string;
}

export interface AdminSizeGuide extends SizeGuide {
  /** Products using it (it can't be deleted while any do). */
  productCount: number;
  updatedAt: string;
}

export type SizeGuideInput = Omit<SizeGuide, 'id' | 'note'> & { note: string | null };

export const SIZE_GUIDE_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  columnsMin: 2,
  columnsMax: 6,
  columnMax: 30,
  rowsMax: 15,
  cellMax: 40,
  noteMax: 400,
} as const;

const tidy = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Trims every text and drops fully empty rows. */
export const cleanSizeGuide = (g: SizeGuideInput): SizeGuideInput => ({
  name: tidy(g.name),
  columns: g.columns.map(tidy),
  rows: g.rows.map((r) => r.map(tidy)).filter((r) => r.some(Boolean)),
  note: g.note?.trim() ? g.note.trim().replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n') : null,
});

/** Problems with a (cleaned) chart; empty = fine. Shared by the admin form and the API. */
export function sizeGuideProblems(g: SizeGuideInput): string[] {
  const L = SIZE_GUIDE_LIMITS;
  const out: string[] = [];
  if (g.name.length < L.nameMin || g.name.length > L.nameMax) out.push(`Name: ${L.nameMin}–${L.nameMax} characters`);
  if (g.columns.length < L.columnsMin || g.columns.length > L.columnsMax) out.push(`Columns: ${L.columnsMin} to ${L.columnsMax}`);
  if (g.columns.some((c) => !c || c.length > L.columnMax)) out.push(`Every column needs a heading (up to ${L.columnMax} characters)`);
  const lower = g.columns.map((c) => c.toLowerCase());
  if (new Set(lower).size !== lower.length) out.push('Two columns have the same heading');
  if (!g.rows.length) out.push('Add at least one row');
  if (g.rows.length > L.rowsMax) out.push(`At most ${L.rowsMax} rows`);
  g.rows.forEach((r, i) => {
    if (r.length !== g.columns.length) out.push(`Row ${i + 1}: one cell per column`);
    else if (!r[0]) out.push(`Row ${i + 1}: fill in the first column (e.g. Small)`);
    if (r.some((c) => c.length > L.cellMax)) out.push(`Row ${i + 1}: cells up to ${L.cellMax} characters`);
  });
  const firsts = g.rows.map((r) => (r[0] ?? '').toLowerCase()).filter(Boolean);
  if (new Set(firsts).size !== firsts.length) out.push('Two rows have the same name in the first column');
  if (g.note && g.note.length > L.noteMax) out.push(`Note: up to ${L.noteMax} characters`);
  return out;
}
