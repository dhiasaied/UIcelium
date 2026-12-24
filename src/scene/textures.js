import * as THREE from 'three';
import { seeded } from '../lib/random.js';

/** Every surface is drawn on a canvas at start-up: no image files to download. */
const cache = new Map();

function draw(name, w, h, paint, { srgb = false, repeat = [1, 1] } = {}) {
  if (cache.has(name)) return cache.get(name);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h, seeded(name.length * 7919 + w));
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...repeat);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  cache.set(name, tex);
  return tex;
}

const grey = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

/** Fine mottling: tiles, soil and puffball skin. */
export const grain = () => draw('grain', 256, 256, (c, w, h, rnd) => {
  c.fillStyle = grey(128);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    c.fillStyle = grey(rnd() * 255, 0.16);
    const s = 1 + rnd() * rnd() * 7;
    c.fillRect(rnd() * w, rnd() * h, s, s);
  }
});

/** Cap skin, multiplied by the cap colour. v = 0 at the rim, 1 at the crown. */
export const capSkin = () => draw('capskin', 512, 256, (c, w, h, rnd) => {
  c.fillStyle = grey(236);
  c.fillRect(0, 0, w, h);
  const shade = c.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(60,40,40,.62)');
  shade.addColorStop(0.45, 'rgba(120,90,80,.12)');
  shade.addColorStop(0.8, 'rgba(255,255,255,0)');
  shade.addColorStop(0.93, 'rgba(255,250,235,.55)');
  shade.addColorStop(1, 'rgba(255,248,230,.75)');
  c.fillStyle = shade;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const y = rnd() * h;
    c.fillStyle = grey(rnd() > 0.5 ? 255 : 60, 0.05 + rnd() * 0.06);
    c.fillRect(rnd() * w, y, 1 + rnd() * 2, 14 + rnd() * 60);
  }
}, { srgb: true });

/** Blades of a gill, repeated around the underside. */
export const gills = () => draw('gills', 512, 16, (c, w, h) => {
  for (let x = 0; x < w; x++) {
    const v = 0.5 + 0.5 * Math.sin((x / w) * Math.PI * 2 * 32);
    c.fillStyle = grey(70 + 185 * v ** 0.6);
    c.fillRect(x, 0, 1, h);
  }
}, { srgb: true, repeat: [2, 1] });

export const fibre = () => draw('fibre', 256, 128, (c, w, h, rnd) => {
  c.fillStyle = grey(205);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) {
    c.fillStyle = grey(rnd() > 0.45 ? 255 : 110, 0.14);
    c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 10 + rnd() * 80);
  }
}, { srgb: true });

/** Zoned bands of a turkey tail. v runs from the bark to the pale growing edge. */
export const bands = () => draw('bands', 64, 256, (c, w, h, rnd) => {
  let y = 0;
  while (y < h) {
    const step = 6 + rnd() * 20;
    c.fillStyle = grey(70 + rnd() * 165);
    c.fillRect(0, y, w, step + 1);
    y += step;
  }
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 0, w, 20);
}, { srgb: true });

export const bark = () => draw('bark', 256, 256, (c, w, h, rnd) => {
  c.fillStyle = grey(140);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) {
    c.strokeStyle = grey(rnd() > 0.4 ? 20 : 235, 0.35);
    c.lineWidth = 1 + rnd() * 4;
    const x = rnd() * w;
    const y = rnd() * h;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + rnd() * 12 - 6, y + 18, x + rnd() * 12 - 6, y + 34, x + rnd() * 10 - 5, y + 30 + rnd() * 50);
    c.stroke();
  }
});

/** Growth rings for the cut face of a stump. */
export const rings = () => draw('rings', 256, 256, (c, w, h, rnd) => {
  c.fillStyle = '#b98f61';
  c.fillRect(0, 0, w, h);
  for (let r = 4; r < 128; r += 3 + rnd() * 5) {
    c.strokeStyle = `rgba(74,44,22,${0.25 + rnd() * 0.4})`;
    c.lineWidth = 1 + rnd() * 1.6;
    c.beginPath();
    c.ellipse(w / 2 + rnd() * 3, h / 2, r, r * (0.95 + rnd() * 0.06), 0, 0, 7);
    c.stroke();
  }
}, { srgb: true });

/** Openwork of the veiled lady's skirt, used as an alpha map. */
export const lattice = () => draw('lattice', 512, 256, (c, w, h) => {
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#000';
  const cols = 16;
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    for (let i = -1; i <= cols; i++) {
      const cw = w / cols;
      const ch = h / rows;
      c.beginPath();
      c.ellipse((i + (r % 2 ? 0.5 : 0)) * cw + cw / 2, r * ch + ch / 2, cw * 0.38, ch * 0.41, 0, 0, 7);
      c.fill();
    }
  }
}, { repeat: [1, 1] });
