import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import * as geo from '../geometry.js';
import { shared } from '../materials.js';
import { Agaric, domeOf } from './parts.jsx';

const SHELVES = [
  { y: 0.42, r: 0.78, turn: 0.1, fan: -0.5 },
  { y: 0.74, r: 0.66, turn: -0.12, fan: 0 },
  { y: 1.04, r: 0.52, turn: 0.16, fan: 0.55 },
];

/** Turkey tail on a stump: three cards, one behind the other. */
export function ShelfCard({ skins, design, n }) {
  const shelves = useRef([]);
  const open = n % 2 === 1;
  useEffect(() => {
    const tweens = shelves.current.map((s, i) => gsap.to(s.rotation, {
      y: SHELVES[i].turn + (open ? SHELVES[i].fan * 1.5 : 0), duration: 0.9, delay: i * 0.05, ease: 'elastic.out(1,0.5)',
    }));
    return () => tweens.forEach((t) => t.kill());
  }, [open]);
  return (
    <group position={[0, 0, -0.34]}>
      <mesh geometry={geo.stump()} material={shared.bark()} scale={[0.64, 1.3, 0.64]} position-y={0.63} castShadow receiveShadow />
      <mesh rotation-x={-Math.PI / 2} position-y={1.281} material={shared.rings()} receiveShadow><circleGeometry args={[0.635, 48]} /></mesh>
      {SHELVES.map((s, i) => (
        <group key={i} position-y={s.y} rotation-y={s.turn} ref={(el) => { if (el) shelves.current[i] = el; }}>
          <mesh geometry={geo.shelf()} material={skins.zoned} rotation-y={-Math.PI / 2} position-z={0.42}
            scale={[s.r, 0.7 + design.round * 0.7, s.r * 1.25]} castShadow receiveShadow />
        </group>
      ))}
    </group>
  );
}

/** Veiled lady: the net gathers up to show the stem and the pearl it keeps. */
export function VeilCard({ skins, design, n }) {
  const net = useRef();
  const egg = useRef();
  const lifted = n % 2 === 1;
  useEffect(() => {
    const ease = 'elastic.out(1,0.55)';
    const a = gsap.to(net.current.scale, { y: lifted ? 0.26 : 1.02, x: lifted ? 0.8 : 1, z: lifted ? 0.8 : 1, duration: 1.1, ease });
    const b = gsap.to(egg.current.scale, { x: lifted ? 0.17 : 0.09, y: lifted ? 0.17 : 0.09, z: lifted ? 0.17 : 0.09, duration: 0.8, ease });
    return () => { a.kill(); b.kill(); };
  }, [lifted]);
  return (
    <>
      <Agaric r={0.4} h={1.36} stem={0.16} dome={domeOf(design) * 1.5} skin={skins.cap} />
      <group ref={net} position-y={1.36}>
        <mesh geometry={geo.veil()} material={skins.net} castShadow />
      </group>
      <mesh ref={egg} geometry={geo.ball()} material={shared.pearl()} position={[0.34, 0.2, 0.36]} castShadow />
    </>
  );
}
