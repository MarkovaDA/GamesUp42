import { useMemo } from 'react';
import { createPlanetUniforms, planetMaterial } from '@/modules/RandomPlanet/materials';
import { planetSphere } from '@/modules/RandomPlanet/constants';
import { usePlanetMotion } from '@/modules/RandomPlanet/hooks';
import type { PlanetBodyProps } from '@/modules/RandomPlanet/types';

/**
 * One planet mesh in a fixed slot. The slot picks which flyby this body draws.
 * Один меш планеты в фиксированном слоте. Слот выбирает, какой пролёт рисует это тело.
 */
export function PlanetBody({ slot }: PlanetBodyProps) {
  const uniforms = useMemo(() => createPlanetUniforms(), []);
  const { meshRef, materialRef } = usePlanetMotion(slot);

  return (
    <mesh ref={meshRef} visible={false}>
      <sphereGeometry args={planetSphere} />
      <shaderMaterial ref={materialRef} {...planetMaterial} uniforms={uniforms} />
    </mesh>
  );
}
