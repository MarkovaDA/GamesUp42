import { useMemo } from 'react';
import { createPlanetUniforms, planetMaterial } from '@/modules/RandomPlanet/materials';
import { planetSlots, planetSphere } from '@/modules/RandomPlanet/constants';
import { usePlanetMotion } from '@/modules/RandomPlanet/hooks';
import type { PlanetBodyProps } from '@/modules/RandomPlanet/types';

function PlanetBody({ slot }: PlanetBodyProps) {
  const uniforms = useMemo(() => createPlanetUniforms(), []);
  const { meshRef, materialRef } = usePlanetMotion(slot);

  return (
    <mesh ref={meshRef} visible={false}>
      <sphereGeometry args={planetSphere} />
      <shaderMaterial ref={materialRef} {...planetMaterial} uniforms={uniforms} />
    </mesh>
  );
}

/**
 * Planets that pass after the sun. Each one keeps a fixed look and a fixed place in the frame.
 * Планеты, которые пролетают после солнца. У каждой свой вид и своё место в кадре.
 */
export function RandomPlanet() {
  return (
    <>
      {planetSlots.map((slot) => (
        <PlanetBody key={slot} slot={slot} />
      ))}
    </>
  );
}
