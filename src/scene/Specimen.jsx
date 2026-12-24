import { useEffect, useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import gsap from 'gsap';
import * as geo from './geometry.js';
import { shared, useSkins } from './materials.js';
import { FUNGI } from './fungi/index.js';
import { TILE } from '../lib/layout.js';
import { designOf, useStore } from '../state/store.js';
import { matches } from '../data/elements.js';
import { goTo, page } from '../lib/scroll.js';

const cursor = (v) => { document.body.style.cursor = v; };

/* The label survives the short trip from the fungus to its "Get code" button. */
let leaving = 0;
const hold = () => clearTimeout(leaving);
const release = (id) => {
  clearTimeout(leaving);
  leaving = setTimeout(() => {
    if (useStore.getState().hovered === id) useStore.getState().setHovered(null);
  }, 260);
};

export function Tile(props) {
  return <mesh geometry={geo.box(TILE, 0.26, TILE, 0.11)} material={shared.tile()} position-y={-0.13} receiveShadow {...props} />;
}

/** The model alone: skins, size and state. Also used for the draft in the nursery. */
export function Fungus({ species, design, n }) {
  const skins = useSkins(design.color);
  const Model = FUNGI[species];
  const body = useRef();
  useEffect(() => {
    const t = gsap.to(body.current.scale, { x: design.size, y: design.size, z: design.size, duration: 0.5, ease: 'back.out(2)' });
    return () => t.kill();
  }, [design.size]);
  return <group ref={body}><Model skins={skins} design={design} n={n} /></group>;
}

/** What the invisible hit area does, on mouse and on touch. */
function useHandlers(id, onPlay) {
  return useMemo(() => {
    const over = (e) => { e.stopPropagation(); hold(); useStore.getState().setHovered(id); cursor('pointer'); };
    /* A finger leaves as soon as it lifts, so on touch the label stays until the next tap. */
    const out = () => { if (!page.touch) release(id); cursor(''); };
    const tapped = (run) => (e) => { e.stopPropagation(); if (e.delta < 8) run(); };
    return { over, out, play: tapped(onPlay), open: tapped(() => { cursor(''); useStore.getState().openElement(id); }) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
}

/** One tile of the field with the element that grows on it. */
export function Specimen({ specimen, position, cols }) {
  const { id, species, name, action, tags } = specimen;
  const root = useRef();
  const body = useRef();
  const design = useStore((s) => designOf(s, specimen));
  const n = useStore((s) => s.uses[id] || 0);
  const hovered = useStore((s) => s.hovered === id && !s.open);
  const query = useStore((s) => s.query);
  const tag = useStore((s) => s.tag);
  const open = useStore((s) => s.open);
  const awake = matches(specimen, query) && (!tag || tags.includes(tag));
  const on = useHandlers(id, () => {
    /* A tap has no hover before it, so using an element also shows its label. */
    hold();
    useStore.getState().setHovered(id);
    useStore.getState().use(id);
  });

  useEffect(() => {
    const a = gsap.to(root.current.position, { y: awake ? (hovered ? 0.14 : 0) : -0.17, duration: 0.6, ease: 'power3.out' });
    return () => a.kill();
  }, [awake, hovered]);
  useEffect(() => {
    const s = awake ? 1 : 0.18;
    const a = gsap.to(body.current.scale, { x: s, y: s, z: s, duration: awake ? 0.9 : 0.4, ease: awake ? 'elastic.out(1,0.6)' : 'power2.in' });
    return () => a.kill();
  }, [awake]);

  return (
    <group position={position}>
      <group ref={root}>
        <Tile onClick={on.open} onPointerOver={on.over} onPointerOut={on.out} />
        <mesh geometry={geo.mound()} material={shared.soil()} scale={[1.36, 1, 1.36]} receiveShadow raycast={() => null} />
        <group ref={body} position-y={0.07} scale={0.18}>
          <Fungus species={species} design={design} n={n} />
        </group>
        <mesh position-y={0.8} onClick={on.play} onPointerOver={on.over} onPointerOut={on.out}>
          <cylinderGeometry args={[1.12, 1.12, 1.5, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
        </mesh>
        {hovered && !open && (
          <Html position={[position[0] * -(cols === 2 ? 0.3 : 0.06), 0.1, TILE / 2]} center zIndexRange={[5, 0]}>
            <div className="chip" onPointerEnter={hold} onPointerLeave={() => !page.touch && release(id)}>
              <span><b>{name}</b><em>{action}</em></span>
              <button type="button" onClick={() => { cursor(''); useStore.getState().openElement(id); }}>Get code</button>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

/** An empty bed at the far end of the field. It shows the draft while the visitor is growing one. */
export function Bed({ position, withDraft }) {
  const draft = useStore((s) => s.draft);
  const n = useStore((s) => s.uses.draft || 0);
  const sprout = useRef();
  const on = useHandlers('bed', () => {
    if (withDraft) useStore.getState().use('draft');
    else goTo('grow');
  });
  useEffect(() => {
    if (!withDraft) return undefined;
    const t = gsap.fromTo(sprout.current.scale, { x: 0.05, y: 0.05, z: 0.05 }, { x: 1, y: 1, z: 1, duration: 1, ease: 'elastic.out(1,0.6)' });
    return () => t.kill();
  }, [withDraft, draft.species]);
  return (
    <group position={position}>
      <Tile />
      <mesh geometry={geo.mound()} material={shared.soil()} scale={[1.2, 1, 1.2]} receiveShadow />
      {withDraft ? (
        <group ref={sprout} position-y={0.07}>
          <Fungus key={draft.species} species={draft.species} design={draft.design} n={n} />
        </group>
      ) : (
        <group position-y={0.2}>
          <mesh geometry={geo.box(0.62, 0.09, 0.14, 0.04)} material={shared.stem()} castShadow />
          <mesh geometry={geo.box(0.14, 0.09, 0.62, 0.04)} material={shared.stem()} castShadow />
        </group>
      )}
      <mesh position-y={0.7} onClick={on.play} onPointerOver={(e) => { e.stopPropagation(); cursor('pointer'); }} onPointerOut={() => cursor('')}>
        <cylinderGeometry args={[1.12, 1.12, 1.3, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  );
}
