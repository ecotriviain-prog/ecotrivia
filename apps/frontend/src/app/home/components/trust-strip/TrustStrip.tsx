import { formatPrice } from '@ecotrivia/shared-utility';
import { Container, Icon, IconName } from '@/components';
import { dispatchText, useStoreSettings } from '@/hooks/useStoreSettings';
import { Badge, Band, Item, Strip } from './TrustStrip.style';

interface Promise {
  icon: IconName;
  text: string;
}

/**
 * The promise bar under the hero. Only what the store keeps, from /admin/settings
 * (dispatch time, free delivery, returns, plant guarantee); nothing when all are off.
 */
export function TrustStrip() {
  const s = useStoreSettings();
  if (!s) return null;
  const items: Promise[] = [];
  if (s.estimate) items.push({ icon: 'package', text: `Dispatched in ${dispatchText(s.estimate.dispatchDays)}` });
  if (s.delivery.freeOver !== undefined) items.push({ icon: 'truck', text: `Free delivery over ${formatPrice(s.delivery.freeOver)}` });
  if (s.returnsDays) items.push({ icon: 'returns', text: `${s.returnsDays}-day returns` });
  if (s.guaranteeDays) items.push({ icon: 'shield', text: `${s.guaranteeDays}-day healthy plant guarantee` });
  if (!items.length) return null;

  return (
    <Band aria-label="Our promises">
      <Container>
        <Strip $count={items.length}>
          {items.map((p) => (
            <Item key={p.text}>
              <Badge aria-hidden><Icon name={p.icon} size={18} strokeWidth={1.8} /></Badge>
              <span>{p.text}</span>
            </Item>
          ))}
        </Strip>
      </Container>
    </Band>
  );
}
