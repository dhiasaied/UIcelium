import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { TAGS, byId } from '../data/elements.js';
import { hyphae, slotPosition } from '../lib/layout.js';
import { seeded } from '../lib/random.js';
import { designOf, useStore } from '../state/store.js';

const TAG_HEX = Object.fromEntries(TAGS.map((t) => [t.id, t.hex]));

const vertexShader = `
  uniform float uTime;
  varying float vT;
  varying float vRim;
  varying float vFog;
  void main() {
    vT = uv.x;
    vec3 p = position;
    p.y += sin(uTime * 0.7 + position.x * 1.7 + position.z) * 0.03 * sin(uv.x * 3.1416);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vRim = abs(dot(n, normalize(-mv.xyz)));
    vFog = smoothstep(8.0, 27.0, -mv.z);
    gl_Position = projectionMatrix * mv;
  }`;

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uLit;
  uniform float uDim;
  uniform float uPulse;
  uniform float uDir;
  uniform float uTime;
  varying float vT;
  varying float vRim;
  varying float vFog;
  void main() {
    vec3 bone = vec3(0.62, 0.55, 0.45);
    float along = uDir > 0.0 ? vT : 1.0 - vT;
    float d = along - uPulse * 1.3;
    float pulse = uPulse <= 0.0 || uPulse >= 1.0 ? 0.0 : exp(-d * d * 90.0) + 0.5 * step(d, 0.0) * exp(d * 5.0);
    float flow = 0.72 + 0.28 * sin(vT * 26.0 - uTime * 3.0);
    vec3 col = mix(bone * (0.12 + 0.55 * vRim * vRim) * (1.0 - 0.72 * uDim), uColor * (0.7 + 1.1 * vRim) * flow, uLit);
    col += uColor * pulse * 2.2 + vec3(pulse * 0.5);
    gl_FragColor = vec4(mix(col, vec3(0.0024), vFog), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** One thread between two elements that share a tag. */
function Hypha({ edge, from, to, seed, clock }) {
  const [geometry, material] = useMemo(() => {
    const rnd = seeded(seed * 131 + 7);
    const w = (k) => (rnd() - 0.5) * k;
    const a = new THREE.Vector3(from[0] + w(0.5), -0.2, from[2] + w(0.5));
    const b = new THREE.Vector3(to[0] + w(0.5), -0.2, to[2] + w(0.5));
    const deep = -1.1 - rnd() * 1.5;
    const at = (t, y, k) => new THREE.Vector3().lerpVectors(a, b, t).setY(y).add(new THREE.Vector3(w(k), w(0.3), w(k)));
    const curve = new THREE.CatmullRomCurve3([a, at(0.06, deep * 0.5, 0.3), at(0.28, deep, 1), at(0.5, deep * 1.12, 1.4), at(0.72, deep, 1), at(0.94, deep * 0.5, 0.3), b]);
    return [
      new THREE.TubeGeometry(curve, 72, 0.026 + rnd() * 0.014, 6),
      new THREE.ShaderMaterial({
        vertexShader, fragmentShader,
        uniforms: { uTime: clock, uLit: { value: 0 }, uDim: { value: 0 }, uPulse: { value: 0 }, uDir: { value: 1 }, uColor: { value: new THREE.Color(TAG_HEX[edge.tag]) } },
      }),
    ];
  }, [edge, from, to, seed, clock]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  const tag = useStore((s) => s.tag);
  useEffect(() => {
    const a = gsap.to(material.uniforms.uLit, { value: tag === edge.tag ? 1 : 0, duration: 0.7 });
    const b = gsap.to(material.uniforms.uDim, { value: tag && tag !== edge.tag ? 1 : 0, duration: 0.7 });
    return () => { a.kill(); b.kill(); };
  }, [tag, edge, material]);

  /* A used element sends a pulse down each of its threads. */
  useEffect(() => useStore.subscribe((s, old) => {
    if (s.pulse === old.pulse || (s.pulse.id !== edge.a && s.pulse.id !== edge.b)) return;
    const u = material.uniforms;
    u.uDir.value = s.pulse.id === edge.a ? 1 : -1;
    const own = s.planted.find((x) => x.id === s.pulse.id) || byId[s.pulse.id];
    if (own && s.tag !== edge.tag) u.uColor.value.set(designOf(s, own).color);
    gsap.fromTo(u.uPulse, { value: 0 }, {
      value: 1, duration: 1.5, ease: 'power1.inOut', overwrite: true,
      onComplete: () => u.uColor.value.set(TAG_HEX[edge.tag]),
    });
  }), [edge, material]);

  return <mesh geometry={geometry} material={material} raycast={() => null} />;
}

/** Fine hairs under every element: one draw call for all of them. */
function Hairs({ cols }) {
  const geometry = useMemo(() => {
    const rnd = seeded(90);
    const pts = [];
    const grow = (x, y, z, dx, dy, dz, left, forks) => {
      for (let i = 0; i < left; i++) {
        const nx = x + dx;
        const ny = Math.min(-0.3, y + dy);
        const nz = z + dz;
        pts.push(x, y, z, nx, ny, nz);
        [x, y, z] = [nx, ny, nz];
        dx = dx * 0.93 + (rnd() - 0.5) * 0.09;
        dz = dz * 0.93 + (rnd() - 0.5) * 0.09;
        dy = dy * 0.86 - 0.004 + (rnd() - 0.5) * 0.04;
        if (forks && rnd() < 0.16) grow(x, y, z, dx + (rnd() - 0.5) * 0.16, dy, dz + (rnd() - 0.5) * 0.16, left - i, forks - 1);
      }
    };
    for (let slot = 0; slot < 16; slot++) {
      const [x, , z] = slotPosition(slot, cols);
      for (let i = 0; i < 9; i++) {
        const a = rnd() * 6.283;
        grow(x + Math.cos(a) * 0.3, -0.24, z + Math.sin(a) * 0.3, Math.cos(a) * 0.09, -0.12, Math.sin(a) * 0.09, 20, 2);
      }
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  }, [cols]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#d9c9ad" transparent opacity={0.3} depthWrite={false} />
    </lineSegments>
  );
}

export function Mycelium({ specimens, cols }) {
  const clock = useMemo(() => ({ value: 0 }), []);
  useFrame((_, dt) => { clock.value += Math.min(dt, 0.05); });
  const shape = specimens.map((s) => `${s.id}:${s.species}`).join();
  const threads = useMemo(() => {
    const at = Object.fromEntries(specimens.map((s) => [s.id, slotPosition(s.slot, cols)]));
    return hyphae(specimens, cols).map((edge, i) => ({ key: `${edge.tag}-${edge.a}-${edge.b}-${cols}`, edge, seed: i + 1, from: at[edge.a], to: at[edge.b] }));
    // A new colour or name does not move any thread.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, cols]);
  return (
    <>
      {threads.map((t) => <Hypha {...t} key={t.key} clock={clock} />)}
      <Hairs cols={cols} />
    </>
  );
}
