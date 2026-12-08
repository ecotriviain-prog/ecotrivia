import { formatPrice, Product } from '@ecotrivia/shared-utility';
import { Icon, ProductImage } from '@/components';
import { Anchor, Arrow, Card, CardText, Pin, SignButton } from './Hotspots.style';

export { Layer as HotspotLayer } from './Hotspots.style';

type PinRef = (el: HTMLDivElement | null) => void;

/** A floor arrow to another zone. */
export function ArrowHotspot({ pin, label, onGo }: { pin: PinRef; label: string; onGo: () => void }) {
  return (
    <Pin ref={pin}>
      <Anchor>
        <Arrow type="button" onClick={onGo} aria-label={`Go to ${label}`}>
          <span><Icon name="chevronUp2" size={30} strokeWidth={2.4} /></span>
          <span>{label}</span>
        </Arrow>
      </Anchor>
    </Pin>
  );
}

/** A sign in the picture ("Indoor Plants →") that takes you there. */
export function SignHotspot({ pin, label, onGo }: { pin: PinRef; label: string; onGo: () => void }) {
  return (
    <Pin ref={pin}>
      <Anchor>
        <SignButton type="button" onClick={onGo} aria-label={`Go to ${label}`} title={label} />
      </Anchor>
    </Pin>
  );
}

/** One of your products as a small display card in the scene; tap to open it. */
export function ProductCardHotspot({ pin, product, onSelect }: { pin: PinRef; product: Product; onSelect: (p: Product) => void }) {
  const price = `${product.maxPrice > product.price ? 'from ' : ''}${formatPrice(product.price)}`;
  return (
    <Pin ref={pin}>
      <Anchor>
        <Card type="button" onClick={() => onSelect(product)} aria-label={`${product.name}, ${price}`}>
          <div><ProductImage photo={product.photos[0]} sizes="170px" alt="" /></div>
          <CardText aria-hidden><span>{product.name}</span><strong>{price}</strong></CardText>
        </Card>
      </Anchor>
    </Pin>
  );
}
