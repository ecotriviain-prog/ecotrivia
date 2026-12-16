import { Icon } from '@/components';
import { ORDER_GROUPS, type OrderGroup } from '../../../../orderProgress';
import { Bar, Count, Period, Tab, Tabs } from './OrderFilters.style';

export interface PeriodOption {
  id: string;
  label: string;
}

interface Props {
  group: OrderGroup;
  counts: Record<OrderGroup, number>;
  onGroup: (g: OrderGroup) => void;
  period: string;
  periods: PeriodOption[];
  onPeriod: (p: string) => void;
}

/** Status tabs with how many orders each holds, and a "when" filter on the right. */
export function OrderFilters({ group, counts, onGroup, period, periods, onPeriod }: Props) {
  return (
    <Bar>
      <Tabs role="tablist" aria-label="Show orders">
        {ORDER_GROUPS.map((g) => (
          <Tab key={g.id} type="button" role="tab" aria-selected={g.id === group} $active={g.id === group} onClick={() => onGroup(g.id)}>
            {g.label}
            <Count $active={g.id === group}>{counts[g.id]}</Count>
          </Tab>
        ))}
      </Tabs>
      <Period>
        <Icon name="sliders" size={16} />
        <select aria-label="Orders placed" value={period} onChange={(e) => onPeriod(e.target.value)}>
          {periods.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
        <Icon name="chevronDown" size={16} />
      </Period>
    </Bar>
  );
}
