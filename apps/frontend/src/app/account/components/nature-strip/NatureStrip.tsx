import { DECOR, Icon, type IconName } from '@/components';
import { Points, Strip, Title } from './NatureStrip.style';

const POINTS: { icon: IconName; label: string }[] = [
  { icon: 'sprout', label: 'Fresh plants' },
  { icon: 'shield', label: 'Secure payments' },
  { icon: 'leaf', label: 'Eco-friendly' },
  { icon: 'headset', label: 'Plant care help' },
];

/** "Bring Nature Closer" band under the account sections, with real leaves at its ends. */
export function NatureStrip() {
  return (
    <Strip aria-label="Why shop with EcoTrivia">
      <img src={DECOR.leaf} alt="" aria-hidden className="lead" width={86} height={54} />
      <Title>
        <strong>Bring Nature Closer</strong>
        <span>Greener spaces. Happier you.</span>
      </Title>
      <Points>
        {POINTS.map((p) => (
          <li key={p.label}><Icon name={p.icon} size={26} strokeWidth={1.4} /><span>{p.label}</span></li>
        ))}
      </Points>
      <img src={DECOR.corner} alt="" aria-hidden className="tail" width={220} height={220} />
    </Strip>
  );
}
