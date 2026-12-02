import { useMemo } from 'react';
import {
  createPlanetGlowUniforms,
  createPlanetRingUniforms,
  createPlanetUniforms,
  planetGlowMaterial,
  planetMaterial,
  planetRingMaterial,
} from '@/modules/RandomPlanet/materials';
import { planetGlow, planetRing, planetSphere } from '@/modules/RandomPlanet/constants';
import { usePlanetMotion } from '@/modules/RandomPlanet/hooks';
import type { PlanetBodyProps } from '@/modules/RandomPlanet/types';

/**
 * One planet mesh in a fixed slot. The slot picks which flyby this body draws.
 * Один меш планеты в фиксированном слоте. Слот выбирает, какой пролёт рисует это тело.
 */
export function PlanetBody({ slot }: PlanetBodyProps) {
  const uniforms = useMemo(() => createPlanetUniforms(), []);
  const glowUniforms = useMemo(() => createPlanetGlowUniforms(), []);
  const ringUniforms = useMemo(() => createPlanetRingUniforms(), []);
  const { glowMaterialRef, glowRef, materialRef, meshRef, ringMaterialRef, ringRef } =
    usePlanetMotion(slot);

  return (
    <mesh ref={meshRef} visible={false}>
      <sphereGeometry args={planetSphere} />
      <shaderMaterial ref={materialRef} {...planetMaterial} uniforms={uniforms} />
      <mesh ref={ringRef} visible={false} renderOrder={planetRing.renderOrder}>
        <planeGeometry args={[planetRing.size, planetRing.size]} />
        <shaderMaterial
          ref={ringMaterialRef}
          {...planetRingMaterial}
          uniforms={ringUniforms}
        />
      </mesh>
      <mesh ref={glowRef} position={[0, 0, planetGlow.lift]} renderOrder={planetGlow.renderOrder}>
        <planeGeometry args={[planetGlow.size, planetGlow.size]} />
        <shaderMaterial
          ref={glowMaterialRef}
          {...planetGlowMaterial}
          uniforms={glowUniforms}
        />
      </mesh>
    </mesh>
  );
}
