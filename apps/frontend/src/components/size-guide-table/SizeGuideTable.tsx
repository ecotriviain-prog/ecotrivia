import type { SizeGuide } from '@ecotrivia/shared-utility';
import { Note, Scroll, Table } from './SizeGuideTable.style';

interface Props {
  guide: Pick<SizeGuide, 'columns' | 'rows' | 'note'>;
  /** Row to highlight, matched to the first column (e.g. the size the shopper picked). */
  current?: string;
  caption?: string;
}

/** A size chart: scrolls sideways inside itself on narrow screens, first column stays in view. */
export function SizeGuideTable({ guide, current, caption }: Props) {
  const pick = current?.trim().toLowerCase();
  return (
    <>
      <Scroll tabIndex={0} role="region" aria-label={caption ?? 'Size chart'}>
        <Table>
          {caption && <caption>{caption}</caption>}
          <thead>
            <tr>{guide.columns.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr>
          </thead>
          <tbody>
            {guide.rows.map((r, i) => (
              <tr key={i} aria-current={!!pick && r[0]?.toLowerCase() === pick ? 'true' : undefined}>
                {r.map((cell, k) => (k === 0 ? <th key={k} scope="row">{cell}</th> : <td key={k}>{cell || '—'}</td>))}
              </tr>
            ))}
          </tbody>
        </Table>
      </Scroll>
      {guide.note && <Note>{guide.note}</Note>}
    </>
  );
}
