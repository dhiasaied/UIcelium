import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as geo from '../geometry.js';
import { shared } from '../materials.js';
import { Agaric, domeOf } from './parts.jsx';

const PINS = 6;
const PIN_X = (i) => -0.86 + i * 0.32;

/** Pins sprout from the trough one character at a time, behind a blinking cursor. */
export function TroughInput({ skins, design, n }) {
  const pins = useRef([]);
  const cursor = useRef();
  const typed = n % (PINS + 1);
  const shown = useRef(3);
  const count = n === 0 ? 3 : typed;

  useEffect(() => {
    const tweens = pins.current.map((p, i) => gsap.to(p.scale, {
      x: i < count ? 1 : 0.001, y: i < count ? 1 : 0.001, z: i < count ? 1 : 0.001,
      duration: i < count ? 0.6 : 0.2, ease: i < count ? 'elastic.out(1.1,0.45)' : 'power2.in',
    }));
    tweens.push(gsap.to(cursor.current.position, { x: PIN_X(count), duration: 0.25, ease: 'power2.out' }));
    shown.current = count;
    return () => tweens.forEach((t) => t.kill());
  }, [count]);

  useFrame(({ clock }) => { cursor.current.visible = clock.elapsedTime % 1.1 < 0.65; });

  return (
    <>
      <mesh geometry={geo.box(2.6, 0.42, 1.08, 0.17)} material={shared.trough()} position-y={0.18} castShadow receiveShadow />
      <mesh geometry={geo.box(2.3, 0.1, 0.78, 0.045)} material={shared.pit()} position-y={0.36} receiveShadow />
      {Array.from({ length: PINS }, (_, i) => (
        <group key={i} position={[PIN_X(i), 0.38, (i % 2) * 0.08 - 0.04]} ref={(el) => { if (el) pins.current[i] = el; }} scale={i < shown.current ? 1 : 0.001}>
          <Agaric r={0.15} h={0.34 + ((i * 7) % 3) * 0.08} stem={0.035} dome={domeOf(design) * 1.5} skin={skins.cap} />
        </group>
      ))}
      <mesh ref={cursor} geometry={geo.box(0.05, 0.56, 0.3, 0.02)} material={shared.pearl()} position={[PIN_X(3), 0.66, 0]} />
    </>
  );
}

const STOPS = [0.6, 0.8, 1, 0, 0.2, 0.4];

/** A milk cap rides its rail; the rail behind it takes the cap's colour. */
export function SlideStem({ skins, design, n }) {
  const knob = useRef();
  const fill = useRef();
  const value = STOPS[n % STOPS.length];

  useEffect(() => {
    const tl = gsap.timeline()
      .to(knob.current.position, { x: -1 + value * 2, duration: 0.6, ease: 'power3.inOut' }, 0)
      .to(fill.current.scale, { x: Math.max(0.001, value), duration: 0.6, ease: 'power3.inOut' }, 0)
      .to(knob.current.rotation, { z: value === 0 ? -0.4 : 0.3, duration: 0.2 }, 0)
      .to(knob.current.rotation, { z: 0, duration: 0.8, ease: 'elastic.out(1.2,0.3)' }, 0.42);
    if (n === 0) tl.progress(1);
    return () => tl.kill();
  }, [n, value]);

  return (
    <>
      <mesh geometry={geo.box(2.5, 0.26, 0.42, 0.12)} material={shared.trough()} position-y={0.12} castShadow receiveShadow />
      <group ref={fill} position={[-1.08, 0.2, 0]}>
        <mesh geometry={geo.box(2.16, 0.16, 0.2, 0.07)} material={skins.flesh} position-x={1.08} />
      </group>
      <group ref={knob} position-y={0.16}>
        <Agaric r={0.48} h={0.82} stem={0.13} dome={domeOf(design) * 0.8} skin={skins.cap} />
      </group>
    </>
  );
}
