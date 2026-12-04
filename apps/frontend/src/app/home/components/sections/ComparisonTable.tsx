import { COMPARISON_MARK_LABEL, ComparisonMark, HomeSection } from '@ecotrivia/shared-utility';
import { Icon, IconName } from '@/components';
import { Mark, Scroll, Table } from './ComparisonTable.style';
import { SectionShell } from './shared/SectionShell';

const ICON: Record<ComparisonMark, IconName> = { YES: 'check', NO: 'close', SOME: 'minus' };

/** COMPARISON: rows of features, one column per option; the first column (this shop) is highlighted. */
export function ComparisonTable({ section }: { section: HomeSection }) {
  const columns = section.config.columns ?? [];
  const rows = section.items.filter((r) => r.title && r.cells?.length === columns.length);
  if (columns.length < 2 || !rows.length) return null;
  return (
    <SectionShell tone={section.tone} title={section.title} subtitle={section.subtitle}>
      <Scroll tabIndex={0} role="region" aria-label={`${section.title ?? 'Comparison'} (scrolls sideways)`}>
        <Table>
          <thead>
            <tr>
              <td />
              {columns.map((c, k) => <th key={k} scope="col" data-us={k === 0 || undefined}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.title}</th>
                {r.cells!.map((cell, k) => (
                  <td key={k} data-us={k === 0 || undefined}>
                    <Mark $mark={cell.mark} aria-label={COMPARISON_MARK_LABEL[cell.mark]}>
                      <Icon name={ICON[cell.mark]} size={20} strokeWidth={2.4} />
                    </Mark>
                    {cell.note && <span>{cell.note}</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </Scroll>
    </SectionShell>
  );
}
