import * as THREE from 'three';
import { SECTIONS, STEP, rowsFor, slotPosition } from '../lib/layout.js';
import { KINDS } from '../data/elements.js';
import { clamp, lerp, smooth } from '../lib/random.js';

const shot = (pos, at) => ({ pos: new THREE.Vector3(...pos), at: new THREE.Vector3(...at) });

/** Look at a point with the subject pushed aside to make room for text. */
function beside([x, , z], { tall, dist, lift, shift, drop, y = 0.7 }) {
  return tall
    ? shot([x, y + lift + 0.6, z + dist * 1.22], [x, y - drop, z])
    : shot([x + shift, y + lift, z + dist], [x + shift, y, z]);
}

/** Camera for a section, `t` being the progress inside it. */
export function sectionShot(name, t, { cols, kind, bed, aspect = 1.6 }) {
  const tall = cols === 2;
  const rows = rowsFor(cols);
  /* Narrower windows step back until all four columns fit. */
  const wide = Math.min(1.45, Math.max(0.92, 1.6 / aspect));
  const far = -(rows - 1) * STEP;
  switch (name) {
    case 'top':
      return tall
        ? shot([0, 5.2, 9.4], [0, 3.5, -4])
        : shot([0, 4.3, 9.6], [0, 3.05, -4]);
    case 'elements': {
      const z = lerp(tall ? -0.6 : -0.9, far + STEP * (tall ? 2.6 : 1.25), t);
      return tall ? shot([0, 14.2, z + 7.6], [0, 0, z - 0.6]) : shot([0, 11.5 * wide, z + 7.9 * wide], [0, 0, z - 0.4]);
    }
    case 'network':
      return tall
        ? shot([lerp(-0.7, 0.7, t), -5.6, 3.4], [0, -2.5, -6])
        : shot([lerp(-3.6, -2.2, t), -3.9, 6.6], [lerp(-2.2, -2.8, t), -1.15, -5]);
    case 'kinds': {
      const i = Math.max(0, KINDS.findIndex((k) => k.id === kind));
      const a = slotPosition(i * 2, cols);
      const b = slotPosition(i * 2 + 1, cols);
      return beside([(a[0] + b[0]) / 2, 0, a[2]], { tall, dist: tall ? 9.6 : 8.4, lift: tall ? 2.9 : 4, shift: -2.7, drop: 2.6 });
    }
    case 'grow':
      return beside(slotPosition(12 + Math.max(0, bed), cols), { tall, dist: 5.6, lift: tall ? 2.7 : 4.3, shift: 1.75, drop: 1.75, y: 0.85 });
    default:
      return tall
        ? shot([0, 9, 10], [0, 3.2, -8])
        : shot([lerp(-5, -4, t), 6.4, 9.5], [0, 2.2, -6]);
  }
}

/** Close view of one element, clear of the editor panel. */
export function elementShot(slot, cols) {
  return beside(slotPosition(slot, cols), { tall: cols === 2, dist: cols === 2 ? 6 : 5.7, lift: cols === 2 ? 3 : 4, shift: 1.6, drop: 1.7, y: 0.8 });
}

/**
 * The page reports a position such as 1.4: two fifths of the way from
 * section 1 to section 2. Sections hold still, then the camera travels.
 */
export function blendShots(place, ctx, out) {
  const i = clamp(Math.floor(place), 0, SECTIONS.length - 1);
  const f = place - i;
  const hold = SECTIONS[i] === 'elements' ? 0.72 : 0.4;
  const a = sectionShot(SECTIONS[i], clamp(f / hold), ctx);
  if (f <= hold || i === SECTIONS.length - 1) {
    out.pos.copy(a.pos);
    out.at.copy(a.at);
    return out;
  }
  const b = sectionShot(SECTIONS[i + 1], 0, ctx);
  const k = smooth((f - hold) / (1 - hold));
  out.pos.lerpVectors(a.pos, b.pos, k);
  out.at.lerpVectors(a.at, b.at, k);
  return out;
}
