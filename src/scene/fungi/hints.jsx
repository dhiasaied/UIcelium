import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import * as geo from '../geometry.js';
import { shared } from '../materials.js';
import { seeded } from '../../lib/random.js';
import { useOnUse } from './parts.jsx';

const SPORES = 150;

const sporeShader = {
  vertexShader: `
    attribute vec4 aSeed;
    uniform float uT;
    varying float vA;
    void main() {
      float age = clamp(uT * 1.35 - aSeed.w * 0.35, 0.0, 1.0);
      float out_ = 1.0 - pow(1.0 - age, 3.0);
      vec3 p = vec3(aSeed.x * out_ * 0.95, 1.05 + out_ * (0.75 + aSeed.y * 1.0) - age * age * 0.35, aSeed.z * out_ * 0.95);
      p.x += sin(age * 6.0 + aSeed.y * 9.0) * 0.07;
      vA = smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(0.45, 1.0, age));
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;
      gl_PointSize = (22.0 + aSeed.w * 46.0) * (0.5 + out_) * 4.0 / -mv.z;
    }`,
  fragmentShader: `
    uniform vec3 uColor;
    varying float vA;
    void main() {
      float d = length(gl_PointCoord - 0.5) * 2.0;
      gl_FragColor = vec4(uColor, vA * 0.42 * smoothstep(1.0, 0.1, d));
      #include <colorspace_fragment>
    }`,
};

/** A puffball explains itself with a cloud of spores. */
export function PuffballTip({ skins, design, n }) {
  const body = useRef();
  const cloud = useRef();
  const [points, material] = useMemo(() => {
    const rnd = seeded(77);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPORES * 3), 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(new Float32Array(Array.from({ length: SPORES }, () => {
      const a = rnd() * 6.283;
      const r = Math.sqrt(rnd());
      return [Math.cos(a) * r, rnd(), Math.sin(a) * r, rnd()];
    }).flat()), 4));
    const m = new THREE.ShaderMaterial({ ...sporeShader, uniforms: { uT: { value: 0 }, uColor: { value: new THREE.Color() } }, transparent: true, depthWrite: false });
    return [g, m];
  }, []);
  useEffect(() => () => { points.dispose(); material.dispose(); }, [points, material]);
  useEffect(() => { material.uniforms.uColor.value.set(design.color).lerp(new THREE.Color('#ffffff'), 0.25); }, [design.color, material]);

  useOnUse(n, () => {
    cloud.current.visible = true;
    const tl = gsap.timeline({ onComplete: () => { if (cloud.current) cloud.current.visible = false; } })
      .to(body.current.scale, { x: 1.14, y: 0.66, z: 1.14, duration: 0.13, ease: 'power2.in' })
      .to(body.current.scale, { x: 1, y: 1, z: 1, duration: 1.0, ease: 'elastic.out(1.1,0.3)' })
      .fromTo(material.uniforms.uT, { value: 0 }, { value: 1, duration: 2.3, ease: 'none' }, 0.1);
    return () => tl.kill();
  });

  const tall = 0.72 + design.round * 0.42;
  return (
    <>
      <group ref={body}>
        <group position-y={0.6 * tall} scale={[0.7, 0.72 * tall, 0.7]}>
          <mesh geometry={geo.puffball()} material={skins.skin} castShadow receiveShadow />
          <mesh geometry={geo.ball()} material={shared.pit()} position-y={0.99} scale={[0.13, 0.05, 0.13]} />
        </group>
      </group>
      <mesh geometry={geo.puffball()} material={skins.skin} position={[0.86, 0.23, 0.42]} scale={0.27} castShadow receiveShadow />
      <mesh geometry={geo.puffball()} material={skins.skin} position={[-0.8, 0.17, 0.62]} scale={0.2} castShadow receiveShadow />
      <points ref={cloud} geometry={points} material={material} visible={false} frustumCulled={false} raycast={() => null} />
    </>
  );
}

/** Five chanterelles. The ones that count stand up in colour. */
export function GillRating({ skins, design, n }) {
  const caps = useRef([]);
  const score = ((n + 2) % 5) + 1;
  useEffect(() => {
    const tweens = caps.current.map((c, i) => {
      const on = i < score;
      const s = on ? 1 : 0.62;
      return gsap.to(c.scale, { x: s, y: s, z: s, duration: on ? 0.8 : 0.3, delay: on ? i * 0.05 : 0, ease: on ? 'elastic.out(1.2,0.4)' : 'power2.out' });
    });
    return () => tweens.forEach((t) => t.kill());
  }, [score]);
  return [0, 1, 2, 3, 4].map((i) => (
    <group key={i} position={[-1.04 + i * 0.52, 0, Math.abs(i - 2) * 0.13 - 0.1]} ref={(el) => { if (el) caps.current[i] = el; }}>
      <mesh geometry={geo.funnel()} material={i < score ? skins.flesh : shared.idle()} rotation={[0.12, i * 1.7, 0]}
        scale={[0.43, 1.02 - design.round * 0.25, 0.43]} castShadow receiveShadow />
    </group>
  ));
}
