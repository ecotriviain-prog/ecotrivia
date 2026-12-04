import type { LabelValue } from '@ecotrivia/shared-utility';
import { Icon } from '@/components';
import { Fold, Table } from './SpecFold.style';

/** "Product specifications": a green bar that opens into the label/value table. */
export function SpecFold({ specs }: { specs: LabelValue[] }) {
  if (!specs.length) return null;
  return (
    <Fold>
      <summary>
        <h2>Product specifications</h2>
        <Icon name="plus" size={20} />
      </summary>
      <Table>
        <tbody>
          {specs.map((row) => (
            <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td></tr>
          ))}
        </tbody>
      </Table>
    </Fold>
  );
}
