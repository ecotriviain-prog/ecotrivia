import { MutableRefObject, useRef } from 'react';
import { Base, Knob } from './Joystick.style';

const RADIUS = 46;

/**
 * On-screen thumb stick for phones: push to walk (further = faster, all the way = run).
 * Writes {x: right, y: forward} (each -1..1) into `value`, read every frame by the walking controls.
 */
export function Joystick({ value }: { value: MutableRefObject<{ x: number; y: number }> }) {
  const knob = useRef<HTMLDivElement>(null);
  const centre = useRef({ x: 0, y: 0 });

  const move = (clientX: number, clientY: number) => {
    let dx = clientX - centre.current.x;
    let dy = clientY - centre.current.y;
    const d = Math.hypot(dx, dy);
    if (d > RADIUS) { dx *= RADIUS / d; dy *= RADIUS / d; }
    value.current = { x: dx / RADIUS, y: -dy / RADIUS };
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const release = () => {
    value.current = { x: 0, y: 0 };
    if (knob.current) knob.current.style.transform = '';
  };

  return (
    <Base
      role="application"
      aria-label="Move: drag the knob"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        centre.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e.clientX, e.clientY)}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <Knob ref={knob} />
    </Base>
  );
}
