import { useEffect, useRef } from 'react';
import * as geo from '../geometry.js';
import { shared } from '../materials.js';

/** Run an effect each time the element is used, but not when it first appears. */
export function useOnUse(n, effect) {
  const last = useRef(n);
  useEffect(() => {
    if (last.current === n) return undefined;
    last.current = n;
    return effect();
    // Only the count matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
}

/** Roundness in the editor becomes how domed the cap is. */
export const domeOf = (design) => 0.55 + design.round * 0.75;

/** Cap, gills and stalk. `capRef` moves with the top of the stalk. */
export function Agaric({ r = 0.3, h = 0.5, stem = 0.07, dome = 1, skin, capRef, stemRef, ring = false, children, ...props }) {
  return (
    <group {...props}>
      <mesh ref={stemRef} geometry={geo.stalk()} material={shared.stem()} scale={[stem, h, stem]} castShadow receiveShadow />
      {ring && <mesh geometry={geo.skirt()} material={shared.stem()} position-y={h * 0.74} scale={[stem, stem * 1.6, stem]} castShadow />}
      <group ref={capRef} position-y={h}>
        <group scale={[r, r * dome, r]}>
          <mesh geometry={geo.domeCap()} material={skin} castShadow receiveShadow />
          <mesh geometry={geo.gillDisc()} material={shared.gill()} position-y={-0.06} receiveShadow />
          {children}
        </group>
      </group>
    </group>
  );
}
