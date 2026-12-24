import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { Bed, Specimen } from './Specimen.jsx';
import { Undergrowth } from './Undergrowth.jsx';
import { Mycelium } from './Mycelium.jsx';
import { Rig } from './Rig.jsx';
import { NURSERY_SIZE, ELEMENTS, allSpecimens } from '../data/elements.js';
import { columnsFor, fillerTiles, slotPosition } from '../lib/layout.js';
import { freeBed, useStore } from '../state/store.js';
import { page } from '../lib/scroll.js';

/** Studio light built from a few soft panels, rendered once. No HDR file needed. */
function Studio() {
  return (
    <Environment resolution={128} frames={1}>
      <color attach="background" args={['#0b0a0d']} />
      <Lightformer form="rect" intensity={2.6} color="#fff3df" position={[-4, 5, 3]} scale={[5, 3, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.8} color="#b9b2ff" position={[6, 3, -4]} scale={[3, 6, 1]} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={1.4} color="#ffffff" position={[0, 7, -2]} scale={2.4} target={[0, 0, 0]} />
    </Environment>
  );
}

/**
 * Shaders are compiled in the background before the first frame, so the page
 * stays responsive while the graphics card prepares the materials.
 */
function Warmup({ onDone }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('debug')) window.__uicelium = { useStore, page, get three() { return get(); } };
    const { gl, scene, camera } = get();
    let alive = true;
    gl.debug.checkShaderErrors = import.meta.env.DEV;
    const start = () => { if (alive) { alive = false; onDone(); } };
    /* On a very slow machine, start after a while even if some shaders are still missing. */
    const limit = setTimeout(start, 12000);
    gl.compileAsync(scene, camera).then(start, start);
    return () => { alive = false; clearTimeout(limit); };
  }, [get, onDone]);
  return null;
}

function FirstFrame() {
  const setReady = useStore((s) => s.setReady);
  const frames = useRef(0);
  useFrame(() => { if (++frames.current === 3) setReady(); });
  return null;
}

function Field() {
  const aspect = useThree((s) => s.size.width / s.size.height);
  const cols = columnsFor(aspect);
  const planted = useStore((s) => s.planted);
  const growing = useStore((s) => s.section === 'grow');
  const specimens = useMemo(() => allSpecimens(planted), [planted]);
  const fillers = useMemo(() => fillerTiles(cols), [cols]);
  const next = freeBed(planted);
  return (
    <>
      <Rig cols={cols} />
      {specimens.map((s) => <Specimen key={`${s.id}-${s.species}`} specimen={s} cols={cols} position={slotPosition(s.slot, cols)} />)}
      {Array.from({ length: NURSERY_SIZE }, (_, bed) => bed)
        .filter((bed) => !planted.some((p) => p.bed === bed))
        .map((bed) => <Bed key={bed} position={slotPosition(ELEMENTS.length + bed, cols)} withDraft={growing && bed === next} />)}
      <Undergrowth fillers={fillers} cols={cols} />
      <Mycelium specimens={specimens} cols={cols} />
    </>
  );
}

export function Experience() {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.5));
  const [warm, setWarm] = useState(false);
  const done = useCallback(() => setWarm(true), []);
  return (
    <Canvas
      frameloop={warm ? 'always' : 'never'}
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={dpr}
      camera={{ fov: 38, near: 0.1, far: 60, position: [0, 4.3, 9.6] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => useStore.getState().setHovered(null)}
      onCreated={({ gl }) => { gl.toneMappingExposure = 1.02; }}
    >
      <color attach="background" args={['#080808']} />
      <fog attach="fog" args={['#080808', 10, 29]} />
      <Studio />
      <Field />
      <Sparkles count={70} scale={[16, 4, 18]} position={[0, 2, -5]} size={2.2} speed={0.25} opacity={0.5} color="#f4e6c8" />
      {warm && <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.8, d - 0.25))} flipflops={3} />}
      <Warmup onDone={done} />
      <FirstFrame />
    </Canvas>
  );
}
