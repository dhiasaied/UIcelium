import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import { blendShots, elementShot } from './shots.js';
import { calm, page } from '../lib/scroll.js';
import { allSpecimens } from '../data/elements.js';
import { freeBed, useStore } from '../state/store.js';
import { clamp } from '../lib/random.js';

/** Moves the camera with the page, and steps in when an element is opened. */
export function Rig({ cols }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const v = useMemo(() => ({
    goal: { pos: new THREE.Vector3(), at: new THREE.Vector3() },
    close: { pos: new THREE.Vector3(), at: new THREE.Vector3() },
    at: new THREE.Vector3(), pos: new THREE.Vector3(), focus: { k: 0 }, started: false,
  }), []);
  const key = useRef();
  const under = useRef();
  const veil = useRef(null);
  const open = useStore((s) => s.open);

  useEffect(() => { veil.current = document.getElementById('ground'); }, []);
  useEffect(() => {
    camera.fov = cols === 2 ? 44 : 38;
    camera.updateProjectionMatrix();
    v.started = false;
  }, [camera, cols, size, v]);

  useEffect(() => {
    if (open) {
      const found = allSpecimens(useStore.getState().planted).find((s) => s.id === open);
      if (!found) return undefined;
      const c = elementShot(found.slot, cols);
      v.close.pos.copy(c.pos);
      v.close.at.copy(c.at);
    }
    const t = gsap.to(v.focus, { k: open ? 1 : 0, duration: calm() ? 0 : 1.15, ease: 'power3.inOut' });
    return () => t.kill();
  }, [open, cols, v]);

  useFrame((_, dt) => {
    const s = useStore.getState();
    const bed = freeBed(s.planted);
    blendShots(page.place, { cols, kind: s.kind, bed: bed < 0 ? 3 : bed, aspect: size.width / size.height }, v.goal);
    const k = v.started ? 1 - Math.exp(-Math.min(dt, 0.1) * (calm() ? 60 : 5)) : 1;
    v.started = true;
    v.pos.lerp(v.goal.pos, k);
    v.at.lerp(v.goal.at, k);
    camera.position.lerpVectors(v.pos, v.close.pos, v.focus.k);
    key.current.target.position.lerpVectors(v.at, v.close.at, v.focus.k);
    const at = key.current.target.position;
    camera.lookAt(at);
    if (!calm()) {
      camera.translateX(page.pointerX * 0.22);
      camera.translateY(-page.pointerY * 0.12);
      camera.lookAt(at);
    }
    /* The sun travels with the view, so one small shadow map covers it. */
    const z = Math.min(camera.position.z - 7, at.z + 2);
    key.current.target.position.set(0, 0, z);
    key.current.position.set(-6.5, 10, z + 5);
    key.current.target.updateMatrixWorld();
    under.current.position.set(camera.position.x, -3.2, camera.position.z - 4);
    /* A blink of darkness while the camera passes through the ground. */
    if (veil.current) veil.current.style.opacity = clamp(1.5 - Math.abs(camera.position.y + 0.1) * 1.3).toFixed(3);
  });

  return (
    <>
      <directionalLight ref={key} color="#fff1dc" intensity={3.1} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-11, 11, 12, -12, 0.5, 34]} />
      </directionalLight>
      <pointLight ref={under} color="#ffe2bd" intensity={26} distance={16} decay={1.8} />
    </>
  );
}
