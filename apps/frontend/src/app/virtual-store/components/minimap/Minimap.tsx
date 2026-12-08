import { Zone, ZoneId } from '../../tour/zones';
import { Caption, Card, Plan, Room } from './Minimap.style';

/** Floor plan of the nursery: where you are, and a shortcut to any zone. */
export function Minimap({ zones, current, onGo }: { zones: Zone[]; current: ZoneId; onGo: (id: ZoneId) => void }) {
  const here = zones.find((z) => z.id === current);
  return (
    <Card aria-label="Store map">
      <Plan>
        {zones.map((z) => (
          <Room
            key={z.id}
            type="button"
            $current={z.id === current}
            style={{ left: `${z.map.x}%`, top: `${z.map.y}%`, width: `${z.map.w}%`, height: `${z.map.h}%` }}
            aria-label={z.id === current ? `${z.name} (you are here)` : `Go to ${z.name}`}
            aria-current={z.id === current ? 'location' : undefined}
            title={z.name}
            onClick={() => onGo(z.id)}
          />
        ))}
      </Plan>
      <Caption>{here?.name}</Caption>
    </Card>
  );
}
