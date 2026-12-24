import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { calm } from '../../lib/scroll.js';
import { Agaric, domeOf } from './parts.jsx';

/** Loops ease to a stop instead of freezing when the visitor pauses them. */
function useLoop(n, frame) {
  const clock = useRef(calm() ? 0 : 1);
  const time = useRef(0);
  useFrame((_, dt) => {
    const wanted = n % 2 === (calm() ? 1 : 0) ? 1 : 0;
    clock.current += (wanted - clock.current) * Math.min(1, dt * 5);
    time.current += Math.min(dt, 0.05) * clock.current;
    frame(time.current);
  });
}

const RING = 10;

/** A fairy ring is already a spinner. */
export function FairyRing({ skins, design, n }) {
  const spots = useRef([]);
  const at = useMemo(() => Array.from({ length: RING }, (_, i) => {
    const a = (i / RING) * Math.PI * 2;
    return [Math.sin(a) * 0.98, 0, -Math.cos(a) * 0.98];
  }), []);
  useLoop(n, (t) => {
    spots.current.forEach((s, i) => {
      const phase = (((t / 1.5 - i / RING) % 1) + 1) % 1;
      const k = Math.max(0, 1 - phase * 1.5) ** 1.6;
      s.scale.set(0.62 + k * 0.5, 0.45 + k * 1.05, 0.62 + k * 0.5);
    });
  });
  return at.map((p, i) => (
    <group key={i} position={p} ref={(el) => { if (el) spots.current[i] = el; }}>
      <Agaric r={0.29} h={0.5} stem={0.055} dome={domeOf(design) * 1.1} skin={skins.cap} rotation-y={i} />
    </group>
  ));
}

/** Velvet shanks rising and falling like the bars of a meter. */
export function RisingStems({ skins, design, n }) {
  const caps = useRef([]);
  const stems = useRef([]);
  useLoop(n, (t) => {
    caps.current.forEach((c, i) => {
      const h = 0.72 + 0.42 * Math.sin(t * 3.2 - i * 0.85) + (i === 2 ? 0.12 : 0);
      c.position.y = h;
      stems.current[i].scale.y = h;
    });
  });
  return [-2, -1, 0, 1, 2].map((x, i) => (
    <Agaric key={x} position={[x * 0.46, 0, 0]} rotation-y={i * 1.3} r={0.225} h={0.8} stem={0.075} dome={domeOf(design) * 1.25} skin={skins.cap}
      capRef={(el) => { if (el) caps.current[i] = el; }} stemRef={(el) => { if (el) stems.current[i] = el; }} />
  ));
}
