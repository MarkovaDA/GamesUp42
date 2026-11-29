import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  Vector3,
  type Group,
  type Mesh,
  type SpriteMaterial,
} from 'three';
import { spaceShipControl } from '@/components/SpaceShip/constants';
import { flightMotion } from '@/components/SpaceShip/services';
import {
  coronaUniforms,
  sunApproach,
  sunView,
} from '@/components/SunPlanet/materials';
import { SUN_SPIN } from '@/constants/sun';
import { clamp01, lerp, smoothStep } from '@/utils/math';
import { placeInCameraView } from '@/utils/view';

/**
 * While the ship approaches, the sun stays put and grows. After the ship flies
 * through or past it, the sun is left behind: it slides down behind the ship,
 * shrinks, and recedes into the distance.
 * Пока корабль приближается, солнце стоит на месте и растёт. После пролёта
 * сквозь него или мимо солнце остаётся позади: уходит вниз за корабль,
 * уменьшается и уходит вдаль.
 */
export function useSunMotion() {
  const groupRef = useRef<Group>(null);
  const coronaRef = useRef<Mesh>(null);
  const sunMaterialRef = useRef<SpriteMaterial>(null);
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size, clock }) => {
    if (!groupRef.current) {
      return;
    }

    const passage = flightMotion.encounter;
    const meetAt = spaceShipControl.passAt;
    const clearAt = spaceShipControl.exitAt;
    const grow = smoothStep(clamp01(passage / meetAt));
    // Start leaving behind only after the ship has cleared the sun.
    // Уходить назад только после того, как корабль вышел из зоны солнца.
    const leftBehind =
      passage <= clearAt
        ? 0
        : smoothStep(clamp01((passage - clearAt) / (1 - clearAt)));
    const departure = 1 - (1 - leftBehind) ** 3;
    const scale = lerp(
      lerp(1, sunApproach.maxScale, grow),
      sunApproach.behindScale,
      departure,
    );
    const distance = lerp(sunView.distance, sunApproach.behindDistance, departure);

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      distance,
      lerp(sunView.offsetX, sunApproach.behindX, departure),
      lerp(sunView.offsetY, sunApproach.behindY, departure),
      {
        forward,
        right,
        up,
      },
    );

    groupRef.current.scale.setScalar(scale);

    coronaUniforms.uTime.value = clock.elapsedTime;
    coronaUniforms.uIntensity.value = 1 + grow * (1 - departure) * sunApproach.glow;

    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }

    if (sunMaterialRef.current) {
      sunMaterialRef.current.rotation = clock.elapsedTime * SUN_SPIN;
    }
  });

  return { groupRef, coronaRef, sunMaterialRef };
}
