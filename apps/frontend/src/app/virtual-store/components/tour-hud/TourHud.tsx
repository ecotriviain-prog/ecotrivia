import { Icon, IconButton } from '@/components';
import { useCart } from '@/context';
import { Zone, ZoneId } from '../../tour/zones';
import { CartPill, Hint, Leave, Title, Top, Zoom, ZoomButton, ZoneButton, Zones } from './TourHud.style';

interface Props {
  zones: Zone[];
  current: ZoneId;
  showHint: boolean;
  onLeave: () => void;
  onGo: (id: ZoneId) => void;
  onZoom: (by: number) => void;
  onFullscreen: () => void;
}

/** Everything over the panorama: leave, where you are, cart, zoom and the zone buttons. */
export function TourHud({ zones, current, showHint, onLeave, onGo, onZoom, onFullscreen }: Props) {
  const { cart, openCart } = useCart();
  const here = zones.find((z) => z.id === current);
  return (
    <>
      <Top>
        <Leave type="button" onClick={onLeave}>
          <Icon name="arrowLeft" size={18} /> Leave store
        </Leave>
        <Title aria-live="polite">
          <Icon name="box" size={18} /> <span>360° Virtual Store ·</span> {here?.name}
        </Title>
        <CartPill>
          <IconButton icon="cart" aria-label={`Cart, ${cart?.itemCount ?? 0} items`} count={cart?.itemCount} aria-haspopup="dialog" onClick={openCart} />
        </CartPill>
      </Top>

      <Zoom>
        <ZoomButton type="button" aria-label="Zoom in" onClick={() => onZoom(-10)}><Icon name="plus" size={18} /></ZoomButton>
        <ZoomButton type="button" aria-label="Zoom out" onClick={() => onZoom(10)}><Icon name="minus" size={18} /></ZoomButton>
        <ZoomButton type="button" aria-label="Full screen" onClick={onFullscreen}><Icon name="expand" size={18} /></ZoomButton>
      </Zoom>

      {showHint && <Hint role="note">Drag to look around · Tap a sign or arrow to walk · Tap a product to see it</Hint>}

      <Zones aria-label="Go to a part of the store">
        {zones.map((z) => (
          <ZoneButton key={z.id} type="button" $current={z.id === current} aria-current={z.id === current ? 'location' : undefined} onClick={() => onGo(z.id)}>
            {z.name}
          </ZoneButton>
        ))}
      </Zones>
    </>
  );
}
