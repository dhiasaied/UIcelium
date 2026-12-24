import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import * as geo from '../geometry.js';
import { shared } from '../materials.js';
import { Agaric, domeOf, useOnUse } from './parts.jsx';

/** A verdigris agaric that walks from one end of its bed to the other. */
export function CapSwitch({ skins, design, n }) {
  const knob = useRef();
  const lit = useRef();
  const on = n % 2 === 0;
  const start = useRef(on);

  useOnUse(n, () => {
    const to = on ? 0.56 : -0.56;
    const tl = gsap.timeline()
      .to(knob.current.rotation, { z: on ? 0.38 : -0.38, duration: 0.16 }, 0)
      .to(knob.current.position, { x: to, duration: 0.46, ease: 'power3.inOut' }, 0)
      .to(knob.current.position, { y: 0.45, duration: 0.2, ease: 'power2.out' }, 0.02)
      .to(knob.current.position, { y: 0.22, duration: 0.22, ease: 'power2.in' }, 0.24)
      .to(knob.current.rotation, { z: 0, duration: 0.9, ease: 'elastic.out(1.3,0.3)' }, 0.42)
      .to(lit.current.scale, { x: on ? 1 : 0.001, duration: 0.45, ease: 'power2.inOut' }, 0);
    return () => tl.kill();
  });

  return (
    <>
      <mesh geometry={geo.box(2.42, 0.34, 1.24, 0.16)} material={shared.trough()} position-y={0.14} castShadow receiveShadow />
      <mesh geometry={geo.box(2.06, 0.1, 0.88, 0.045)} material={shared.pit()} position-y={0.28} receiveShadow />
      <group position={[-1.0, 0.3, 0]} ref={lit} scale-x={start.current ? 1 : 0.001}>
        <mesh geometry={geo.box(2.0, 0.1, 0.82, 0.045)} material={skins.flesh} position-x={1.0} receiveShadow />
      </group>
      <group ref={knob} position={[start.current ? 0.56 : -0.56, 0.22, 0]}>
        <Agaric r={0.56} h={0.62} stem={0.15} dome={domeOf(design)} ring skin={on ? skins.cap : shared.idle()} />
      </group>
    </>
  );
}

const CUPS = [[-0.82, 0.02, 0.24], [0.02, 0.02, -0.3], [0.84, 0.02, 0.28]];

/** Three elf cups and one pearl: the pearl is the choice. */
export function CupRadio({ skins, design, n }) {
  const pearl = useRef();
  const cups = useRef([]);
  const at = n % 3;

  useEffect(() => {
    const [x, , z] = CUPS[at];
    if (n === 0) {
      pearl.current.position.set(x, 0.36, z);
      return undefined;
    }
    const cup = cups.current[at];
    const tl = gsap.timeline()
      .to(pearl.current.position, { x, z, duration: 0.55, ease: 'none' }, 0)
      .to(pearl.current.position, { y: 1.55, duration: 0.28, ease: 'power2.out' }, 0)
      .to(pearl.current.position, { y: 0.36, duration: 0.27, ease: 'power2.in' }, 0.28)
      .to(cup.scale, { y: 0.78, x: 1.1, z: 1.1, duration: 0.09 }, 0.54)
      .to(cup.scale, { y: 1, x: 1, z: 1, duration: 0.8, ease: 'elastic.out(1.2,0.3)' }, 0.63);
    return () => tl.kill();
  }, [n, at]);

  const deep = 0.6 + design.round * 0.35;
  return (
    <>
      {CUPS.map((p, i) => (
        <group key={i} position={p} ref={(el) => { if (el) cups.current[i] = el; }}>
          <group scale={[0.5, 0.5 * deep + 0.08, 0.5]} rotation={[0.16, i, 0]} position-y={0.06}>
            <mesh geometry={geo.cupOuter()} material={shared.stem()} castShadow />
            <mesh geometry={geo.cupInner()} material={skins.cap} receiveShadow />
          </group>
        </group>
      ))}
      <mesh ref={pearl} geometry={geo.ball()} material={shared.pearl()} scale={0.21} castShadow />
    </>
  );
}
