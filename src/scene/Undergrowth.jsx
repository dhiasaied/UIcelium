import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import * as geo from './geometry.js';
import { shared } from './materials.js';
import { TILE, slotPosition } from '../lib/layout.js';
import { PALETTE } from '../data/elements.js';
import { seeded } from '../lib/random.js';

const m = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const p = new THREE.Vector3();
const s = new THREE.Vector3();
const c = new THREE.Color();

function fill(mesh, items) {
  items.forEach((it, i) => {
    mesh.setMatrixAt(i, m.compose(p.set(...it.p), q.setFromEuler(e.set(...(it.r || [0, 0, 0]))), s.set(...it.s)));
    if (it.c) mesh.setColorAt(i, c.set(it.c));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

function Many({ items, geometry, material, ...props }) {
  const ref = useRef();
  useLayoutEffect(() => fill(ref.current, items), [items]);
  return <instancedMesh key={items.length} ref={ref} args={[geometry, material, items.length]} raycast={() => null} {...props} />;
}

/** Everything that is scenery: outer tiles, wild caps, moss and pebbles. */
export function Undergrowth({ fillers, cols }) {
  const { tiles, caps, stems, moss, pebbles } = useMemo(() => {
    const rnd = seeded(2026);
    const out = { tiles: [], caps: [], stems: [], moss: [], pebbles: [] };
    fillers.forEach(([x, , z]) => {
      const y = -0.13 - rnd() * 0.12;
      out.tiles.push({ p: [x, y, z], s: [1, 1, 1] });
      if (rnd() > 0.62) return;
      const tone = PALETTE[Math.floor(rnd() * PALETTE.length)].hex;
      const count = 1 + Math.floor(rnd() * 4);
      const cx = x + (rnd() - 0.5) * 1.4;
      const cz = z + (rnd() - 0.5) * 1.4;
      for (let i = 0; i < count; i++) {
        const h = 0.25 + rnd() * 0.6;
        const r = 0.14 + rnd() * 0.26;
        const px = cx + (rnd() - 0.5) * 0.9;
        const pz = cz + (rnd() - 0.5) * 0.9;
        out.stems.push({ p: [px, y + 0.12, pz], s: [0.045 + r * 0.08, h, 0.045 + r * 0.08] });
        out.caps.push({ p: [px, y + 0.12 + h, pz], r: [0, rnd() * 6, 0], s: [r, r * (0.7 + rnd() * 0.7), r], c: tone });
      }
    });
    for (let slot = 0; slot < 16; slot++) {
      const [x, , z] = slotPosition(slot, cols);
      for (let i = 0; i < 110; i++) {
        const a = rnd() * 6.283;
        const r = 0.96 + rnd() * rnd() * 0.42;
        out.moss.push({
          p: [x + Math.cos(a) * r, 0.0, z + Math.sin(a) * r], r: [(rnd() - 0.5) * 0.9, a, (rnd() - 0.5) * 0.9],
          s: [1 + rnd(), 0.08 + rnd() * 0.17, 1 + rnd()], c: ['#4d6b2f', '#6f8b3a', '#38512a'][i % 3],
        });
      }
      for (let i = 0; i < 5; i++) {
        const a = rnd() * 6.283;
        const k = 0.035 + rnd() * 0.055;
        out.pebbles.push({ p: [x + Math.cos(a) * 1.28, 0.02, z + Math.sin(a) * 1.28], r: [rnd(), a, rnd()], s: [k, k, k] });
      }
    }
    return out;
  }, [fillers, cols]);

  const wild = useMemo(() => new THREE.MeshStandardMaterial({ map: shared.idle().map, roughness: 0.36 }), []);

  return (
    <>
      <Many items={tiles} geometry={geo.box(TILE, 0.26, TILE, 0.11)} material={shared.tile()} receiveShadow />
      <Many items={stems} geometry={geo.wildStalk()} material={shared.stem()} castShadow />
      <Many items={caps} geometry={geo.wildCap()} material={wild} castShadow />
      <Many items={moss} geometry={geo.blade()} material={shared.moss()} receiveShadow />
      <Many items={pebbles} geometry={geo.pebble()} material={shared.pebble()} castShadow receiveShadow />
    </>
  );
}
