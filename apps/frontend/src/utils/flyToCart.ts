/** Where a flying photo lands: the cart banner's photo, else the Cart tab (phones). */
const TARGETS = ['[data-cart-target]', '[data-cart-tab]'];

function visibleTarget(): HTMLElement | undefined {
  for (const sel of TARGETS) {
    const el = document.querySelector<HTMLElement>(sel);
    const r = el?.getBoundingClientRect();
    if (el && r && r.width > 0 && r.height > 0) return el;
  }
  return undefined;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/**
 * A copy of the product photo hops up from `from` and arcs into the cart, which then gives a little bump.
 * Waits two frames first so a banner that appears with the first item is there to land on.
 * Does nothing for people who asked for less motion.
 */
export async function flyToCart(from: DOMRect, imageUrl?: string): Promise<void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  await nextFrame();
  await nextFrame();
  const target = visibleTarget();
  if (!target || from.width === 0) return;
  const to = target.getBoundingClientRect();

  const size = Math.min(from.width, from.height, 120);
  const startX = from.left + from.width / 2 - size / 2;
  const startY = from.top + from.height / 2 - size / 2;
  const dx = to.left + to.width / 2 - (startX + size / 2);
  const dy = to.top + to.height / 2 - (startY + size / 2);
  const end = Math.max(to.width, to.height) / size;

  const ghost = document.createElement(imageUrl ? 'img' : 'div');
  if (ghost instanceof HTMLImageElement) { ghost.src = imageUrl!; ghost.alt = ''; }
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${startX}px`,
    top: `${startY}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: 'cover',
    borderRadius: '14px',
    background: '#dfe8dc',
    boxShadow: '0 10px 28px rgba(0,0,0,0.25)',
    zIndex: '1000',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
  });
  document.body.appendChild(ghost);

  // Jump up first, then fall along an arc into the cart while shrinking.
  const flight = ghost.animate(
    [
      { transform: 'translate(0, 0) scale(1)', offset: 0 },
      { transform: 'translate(0, -46px) scale(1.08)', offset: 0.22, easing: 'cubic-bezier(0.3, 0, 0.7, 1)' },
      { transform: `translate(${dx * 0.55}px, ${Math.min(dy * 0.35, -30)}px) scale(${(1 + end) / 1.6})`, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.85, offset: 1 },
    ],
    { duration: 820, easing: 'ease-in-out', fill: 'forwards' },
  );
  try {
    await flight.finished;
  } catch {
    // Cancelled (page hidden): just clean up.
  }
  ghost.remove();
  (visibleTarget() ?? target).animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(0.96)' }, { transform: 'scale(1)' }],
    { duration: 380, easing: 'ease-out' },
  );
}
