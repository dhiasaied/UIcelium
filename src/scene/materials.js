import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import * as tex from './textures.js';

const cache = new Map();
const once = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

const std = (o) => new THREE.MeshStandardMaterial(o);

export const shared = {
  tile: () => once('tile', () => std({ color: '#2b2b30', roughness: 0.6, metalness: 0.1, bumpMap: tex.grain(), bumpScale: 0.35 })),
  stem: () => once('stem', () => std({ color: '#efe4cf', roughness: 0.75, map: tex.fibre(), bumpMap: tex.fibre(), bumpScale: 1.2 })),
  gill: () => once('gill', () => std({ color: '#e9d9bd', roughness: 0.85, map: tex.gills(), bumpMap: tex.gills(), bumpScale: 2 })),
  soil: () => once('soil', () => std({ color: '#3b2b20', roughness: 1, bumpMap: tex.grain(), bumpScale: 3 })),
  bark: () => once('bark', () => std({ color: '#5b412f', roughness: 0.95, bumpMap: tex.bark(), map: tex.bark(), bumpScale: 5 })),
  rings: () => once('rings', () => std({ roughness: 0.8, map: tex.rings() })),
  wart: () => once('wart', () => std({ color: '#fbf3e2', roughness: 0.9, bumpMap: tex.grain(), bumpScale: 1 })),
  pebble: () => once('pebble', () => std({ color: '#6b6660', roughness: 0.9, flatShading: true })),
  moss: () => once('moss', () => std({ color: '#ffffff', roughness: 0.9 })),
  trough: () => once('trough', () => std({ color: '#343138', roughness: 0.42, metalness: 0.1, bumpMap: tex.grain(), bumpScale: 0.4 })),
  pit: () => once('pit', () => std({ color: '#0d0c0e', roughness: 0.9 })),
  idle: () => once('idle', () => std({ color: '#8b8378', roughness: 0.7, map: tex.capSkin() })),
  pearl: () => once('pearl', () => std({ color: '#fff6e6', roughness: 0.16 })),
};

/**
 * Skins tinted with one element's colour. The colour glides to its new value
 * when the visitor changes it, so the fungus follows the editor.
 */
export function useSkins(color) {
  const skins = useMemo(() => {
    const cap = new THREE.MeshPhysicalMaterial({
      color, map: tex.capSkin(), roughness: 0.36, clearcoat: 0.4, clearcoatRoughness: 0.36,
      bumpMap: tex.grain(), bumpScale: 0.5, side: THREE.DoubleSide,
    });
    const flesh = new THREE.MeshPhysicalMaterial({
      color, map: tex.fibre(), roughness: 0.5, clearcoat: 0.25, bumpMap: tex.fibre(), bumpScale: 1.5, side: THREE.DoubleSide,
    });
    const zoned = std({ color, map: tex.bands(), roughness: 0.75, bumpMap: tex.bands(), bumpScale: 1.5, side: THREE.DoubleSide });
    const net = std({ color, alphaMap: tex.lattice(), alphaTest: 0.5, roughness: 0.6, side: THREE.DoubleSide });
    const skin = std({ color, roughness: 0.85, bumpMap: tex.grain(), bumpScale: 4 });
    return { cap, flesh, zoned, net, skin };
    // The first colour only: later ones are animated below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const to = new THREE.Color(color);
    const tweens = Object.values(skins).map((m) =>
      gsap.to(m.color, { r: to.r, g: to.g, b: to.b, duration: 0.5, ease: 'power2.out' }));
    return () => tweens.forEach((t) => t.kill());
  }, [color, skins]);

  useEffect(() => () => Object.values(skins).forEach((m) => m.dispose()), [skins]);
  return skins;
}
