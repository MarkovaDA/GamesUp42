import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { type Group, type Mesh, type SpriteMaterial } from 'three';
import { cameraView } from '@/modules/Scene';
import { sceneScale } from '@/modules/Scene/constants';
import { useFlightMotion } from '@/modules/SpaceShip/providers';
import { SUN_SPIN } from '@/modules/SunPlanet/constants';
import { coronaUniforms } from '@/modules/SunPlanet/materials';
import { sampleSunApproach } from '@/modules/SunPlanet/utils/approach';

/**
 * Sun grows on approach. Through: flares, then vanishes.
 * Past: slides aside past the ship and falls behind.
 * Солнце растёт при сближении. Сквозь: вспышка и исчезновение.
 * Мимо: уезжает сбоку мимо корабля и уходит назад.
 */
export function useSunMotion() {
  const flightMotion = useFlightMotion();
  const groupRef = useRef<Group>(null);
  const coronaRef = useRef<Mesh>(null);
  const sunMaterialRef = useRef<SpriteMaterial>(null);

  useFrame(({ camera, size, clock }) => {
    if (!groupRef.current) {
      return;
    }

    const sun = sampleSunApproach(
      flightMotion.encounter,
      flightMotion.passage,
      flightMotion.pastSide,
    );

    cameraView.place(
      groupRef.current.position,
      camera,
      size,
      sun.distance,
      sun.offsetX,
      sun.offsetY,
    );

    groupRef.current.scale.setScalar(sun.scale * sceneScale);
    groupRef.current.visible = sun.inFrame;

    coronaUniforms.uTime.value = clock.elapsedTime;
    coronaUniforms.uIntensity.value = sun.intensity;

    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }

    if (sunMaterialRef.current) {
      sunMaterialRef.current.rotation = clock.elapsedTime * SUN_SPIN;
      sunMaterialRef.current.opacity = sun.opacity;
    }

  }, -1);

  return { groupRef, coronaRef, sunMaterialRef };
}
