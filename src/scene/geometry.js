import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';
import { seeded } from '../lib/random.js';

/** Unit-sized shapes, built once and shared by every fungus. */
const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const lathe = (pts, seg = 48, start = 0, len = Math.PI * 2) =>
  new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, start, len);
const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

function bend(geo, f) {
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    f(v.fromBufferAttribute(p, i));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Rounded dome with a rim that tucks under. Radius 1, crown at y = 0.62. */
export const domeCap = () => once('dome', () => lathe(range(18, (t) => {
  const a = -0.42 + t * (Math.PI / 2 + 0.42);
  return [Math.max(0, Math.cos(a)), Math.sin(a) * (a < 0 ? 0.3 : 0.62)];
}), 40));

export const gillDisc = () => once('gills', () => lathe(range(5, (t) => {
  const x = 0.1 + t * 0.83;
  return [x, 0.13 - 0.25 * x * x];
}), 40));

/** Lighter version for the wild caps in the background. */
export const wildCap = () => once('wild', () => lathe(range(8, (t) => {
  const a = -0.35 + t * (Math.PI / 2 + 0.35);
  return [Math.max(0, Math.cos(a)), Math.sin(a) * (a < 0 ? 0.3 : 0.62)];
}), 20));
export const wildStalk = () => once('wildStalk', () => new THREE.CylinderGeometry(1, 1.5, 1, 9, 1, true).translate(0, 0.5, 0));

/** Tall bell of an ink cap. Radius about 0.62, height 1.5. */
export const bellCap = () => once('bell', () => lathe([
  [0.5, 0.04], [0.6, -0.02], [0.66, 0.02],
  ...range(22, (t) => [0.62 * Math.sqrt(Math.max(0, 1 - t ** 2.4)), 0.06 + t * 1.42]),
], 48));

/** Stem and funnel in one piece, with a wavy lip. Height 1, lip radius about 0.62. */
export const funnel = () => once('funnel', () => {
  const outer = range(18, (t) => [0.13 + 0.03 * (1 - t) + 0.46 * t ** 3.2, t]);
  const inner = range(12, (t) => [0.59 * (1 - t), 1.015 - 0.42 * Math.sin((t * Math.PI) / 2)]);
  return bend(lathe([...outer, [0.6, 1.025], ...inner.slice(1)], 72), (v) => {
    const a = Math.atan2(v.z, v.x);
    const r = Math.hypot(v.x, v.z);
    const k = Math.max(0, (r - 0.24) / 0.36);
    v.y += k * (0.07 * Math.sin(a * 5) + 0.04 * Math.sin(a * 3 + 1));
    const s = 1 + k * 0.1 * Math.sin(a * 4 + 2);
    v.x *= s;
    v.z *= s;
  });
});

/** Open cup, radius 1. The outside and inside get their own meshes. */
export const cupOuter = () => once('cupO', () => lathe(range(20, (t) => {
  const a = -Math.PI / 2 + t * 1.75;
  return [Math.max(0.0, Math.cos(a)), Math.sin(a) * 0.8 + 0.8];
}), 48));
export const cupInner = () => once('cupI', () => lathe(range(20, (t) => {
  const a = -Math.PI / 2 + 1.75 - t * 1.75;
  return [Math.max(0, Math.cos(a) * 0.92), Math.sin(a) * 0.72 + 0.81];
}), 48));

/** Slightly crooked stalk, radius 1 at the top, height 1. */
export const stalk = () => once('stalk', () => bend(
  lathe(range(10, (t) => [1 + 0.75 * (1 - t) ** 3 - 0.12 * Math.sin(t * Math.PI), t]), 18),
  (v) => { v.x += 0.35 * Math.sin(v.y * Math.PI) * 0.6; },
));

export const skirt = () => once('skirt', () => lathe([[0.7, 0], [1.05, -0.2], [1.5, -0.55], [1.62, -0.62]], 36));

/** Flaring net of the veiled lady, hung from y = 0 down to y = -1. */
export const veil = () => once('veil', () => bend(
  lathe(range(20, (t) => [0.22 + 0.68 * (1 - t) ** 0.8, -1 + t]), 64),
  (v) => {
    const a = Math.atan2(v.z, v.x);
    const s = 1 + 0.07 * Math.sin(a * 7) * -v.y;
    v.x *= s;
    v.z *= s;
  },
));

export const puffball = () => once('puff', () => bend(new THREE.SphereGeometry(1, 48, 36), (v) => {
  const low = Math.max(0, -v.y);
  v.x *= 1 - low * 0.4;
  v.z *= 1 - low * 0.4;
  v.y = v.y * 0.9 - low * 0.12;
  if (v.y > 0.8) v.y += (v.y - 0.8) * 0.6;
}));

/** Half-round shelf growing out of bark, radius 1, zoned from rim to root. */
export const shelf = () => once('shelf', () => bend(
  lathe([[0.02, -0.12], [0.6, -0.1], [0.97, -0.01], [1, 0.03], [0.96, 0.07], [0.7, 0.1], [0.35, 0.15], [0.02, 0.2]], 48, 0, Math.PI),
  (v) => {
    const a = Math.atan2(v.z, v.x);
    const r = Math.hypot(v.x, v.z);
    v.y += r * r * 0.07 * Math.sin(a * 6);
    const s = 1 + 0.05 * Math.sin(a * 9);
    v.x *= s;
    v.z *= s;
  },
));

export const stump = () => once('stump', () => bend(new THREE.CylinderGeometry(1, 1.12, 1, 64, 12, true), (v) => {
  const a = Math.atan2(v.z, v.x);
  const flare = (0.5 - v.y) ** 3 * 0.22;
  const s = 1 + 0.035 * Math.sin(a * 11) + 0.03 * Math.sin(a * 5 + 1) + flare * (1 + Math.sin(a * 5));
  v.x *= s;
  v.z *= s;
}));

export const mound = () => once('mound', () => {
  const rnd = seeded(41);
  const bumps = Array.from({ length: 9 }, () => [rnd() * 6, 2 + rnd() * 9]);
  return bend(lathe([...range(14, (t) => [1 - t, 0.17 * Math.sin((t * Math.PI) / 2) - 0.02])], 56), (v) => {
    const a = Math.atan2(v.z, v.x);
    const r = Math.hypot(v.x, v.z);
    const w = bumps.reduce((s, [p, f]) => s + Math.sin(a * Math.round(f) + p), 0) / 9;
    v.x *= 1 + w * 0.12 * r;
    v.z *= 1 + w * 0.12 * r;
    v.y += w * 0.04 * r * (1 - r);
  });
});

export const wart = () => once('wart', () => new THREE.IcosahedronGeometry(1, 1).scale(1, 0.45, 1));
export const ball = () => once('ball', () => new THREE.SphereGeometry(1, 24, 18));
export const pebble = () => once('pebble', () => new THREE.DodecahedronGeometry(1, 0).scale(1, 0.6, 0.8));
export const blade = () => once('blade', () => new THREE.ConeGeometry(0.012, 1, 3, 1).translate(0, 0.5, 0));

export const box = (w, h, d, r) =>
  once(`box${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r));
