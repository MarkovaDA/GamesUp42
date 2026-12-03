import { useMemo } from 'react';
import { blackHoleLook } from '@/modules/BlackHole/constants';
import { useBlackHoleMotion } from '@/modules/BlackHole/hooks';
import {
  blackHoleMaterial,
  createBlackHoleUniforms,
} from '@/modules/BlackHole/materials';

/**
 * Black hole as a camera-facing portrait: dark void and spiral arms.
 * Same framing idea as the sun sprite, so it fits the scene language.
 * Later it will pull the ship in if the hull gets too close.
 * Чёрная дыра — портрет лицом к камере: тёмная пустота и спиральные рукава.
 * Тот же приём кадра, что у спрайта солнца, поэтому она ложится в язык сцены.
 * Позже будет засасывать корабль, если корпус подойдёт слишком близко.
 */
export function BlackHole() {
  const uniforms = useMemo(() => createBlackHoleUniforms(), []);
  const { groupRef, materialRef, portraitRef } = useBlackHoleMotion();

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={portraitRef} renderOrder={blackHoleLook.renderOrder}>
        <planeGeometry args={blackHoleLook.portrait} />
        <shaderMaterial
          ref={materialRef}
          {...blackHoleMaterial}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
}
