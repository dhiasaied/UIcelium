import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import * as geo from '../geometry.js';
import { shared } from '../materials.js';
import { seeded } from '../../lib/random.js';
import { Agaric, domeOf, useOnUse } from './parts.jsx';

/** Fly agaric: the whole cap is a push button. */
export function PressCap({ skins, design, n }) {
  const cap = useRef();
  const stem = useRef();
  const warts = useMemo(() => {
    const rnd = seeded(12);
    return Array.from({ length: 26 }, (_, i) => {
      const up = 0.16 + 0.8 * ((i + 0.5) / 26);
      const a = i * 2.4 + rnd();
      const x = Math.sqrt(1 - up * up);
      return { p: [Math.cos(a) * x, up * 0.62, Math.sin(a) * x], s: 0.045 + rnd() * 0.05 };
    });
  }, []);

  useOnUse(n, () => {
    const tl = gsap.timeline()
      .to(cap.current.position, { y: 0.4, duration: 0.11, ease: 'power2.in' })
      .to(cap.current.scale, { x: 1.12, y: 0.72, z: 1.12, duration: 0.11, ease: 'power2.in' }, 0)
      .to(stem.current.scale, { y: 0.4, duration: 0.11, ease: 'power2.in' }, 0)
      .to(cap.current.position, { y: 0.95, duration: 0.9, ease: 'elastic.out(1.1,0.35)' })
      .to(stem.current.scale, { y: 0.95, duration: 0.9, ease: 'elastic.out(1.1,0.35)' }, '<')
      .to(cap.current.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1.1,0.35)' }, '<');
    return () => tl.kill();
  });

  return (
    <>
      <Agaric r={0.98} h={0.95} stem={0.17} dome={domeOf(design)} ring skin={skins.cap} capRef={cap} stemRef={stem}>
        {warts.map((w, i) => (
          <mesh key={i} geometry={geo.wart()} material={shared.wart()} position={w.p} rotation={[w.p[2] * 1.2, 0, -w.p[0] * 1.2]} scale={w.s} />
        ))}
      </Agaric>
      <Agaric r={0.2} h={0.24} stem={0.06} dome={1.5} skin={skins.cap} position={[0.86, 0, 0.62]} rotation-z={-0.16} />
    </>
  );
}

const BELLS = [
  { p: [-0.12, 0, 0], h: 0.62, s: 0.82, tilt: 0.04 },
  { p: [0.68, 0, 0.32], h: 0.3, s: 0.52, tilt: -0.16 },
  { p: [-0.78, 0, 0.42], h: 0.2, s: 0.42, tilt: 0.18 },
];

/** Ink caps: the rims let go of their ink. */
export function InkCap({ skins, design, n }) {
  const caps = useRef([]);
  const drops = useRef([]);

  useOnUse(n, () => {
    const tl = gsap.timeline();
    caps.current.forEach((c, i) => {
      tl.to(c.scale, { y: 0.8, x: 1.1, z: 1.1, duration: 0.14 }, i * 0.07)
        .to(c.scale, { y: 1, x: 1, z: 1, duration: 0.8, ease: 'elastic.out(1,0.35)' }, i * 0.07 + 0.14);
    });
    drops.current.forEach((d, i) => {
      const from = d.userData.y;
      tl.fromTo(d.scale, { x: 0, y: 0, z: 0 }, { x: 0.05, y: 0.08, z: 0.05, duration: 0.25 }, i * 0.05)
        .fromTo(d.position, { y: from }, { y: 0.1, duration: 0.42, ease: 'power2.in' }, i * 0.05 + 0.25)
        .to(d.scale, { x: 0.12, y: 0.01, z: 0.12, duration: 0.12 })
        .to(d.scale, { x: 0, y: 0, z: 0, duration: 0.5 });
    });
    return () => tl.kill();
  });

  const drip = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const b = BELLS[i % 3];
    const a = i * 2.1;
    return [b.p[0] + Math.cos(a) * 0.56 * b.s, b.h, b.p[2] + Math.sin(a) * 0.56 * b.s];
  }), []);

  return (
    <>
      {BELLS.map((b, i) => (
        <group key={i} position={b.p} rotation-z={b.tilt}>
          <mesh geometry={geo.stalk()} material={shared.stem()} scale={[0.1 * b.s + 0.02, b.h + 0.5 * b.s, 0.1 * b.s + 0.02]} castShadow />
          <group ref={(el) => { if (el) caps.current[i] = el; }} position-y={b.h}>
            <mesh geometry={geo.bellCap()} material={skins.cap} scale={[b.s, b.s * (1.35 - design.round * 0.5), b.s]} castShadow receiveShadow />
          </group>
        </group>
      ))}
      {drip.map((p, i) => (
        <mesh key={i} ref={(el) => { if (el) { el.userData.y = p[1]; drops.current[i] = el; } }} position={p} scale={0} geometry={geo.ball()} material={skins.cap} />
      ))}
    </>
  );
}
