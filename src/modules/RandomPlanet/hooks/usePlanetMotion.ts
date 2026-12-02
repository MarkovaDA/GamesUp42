import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Mesh, PerspectiveCamera, ShaderMaterial } from 'three';
import { cameraView } from '@/modules/Scene';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { spaceShipView } from '@/modules/SpaceShip/constants';
import { flightMotion } from '@/modules/SpaceShip/services';
import {
  planetForSlot,
  planetOverlapsShip,
  planetScheduleOrigin,
  samplePlanetApproach,
} from '@/modules/RandomPlanet/utils';

/**
 * Places one planet slot from the flight progress.
 * Empty slots hide until the next planet enters the frame.
 * Ставит один слот планеты по пройденному пути.
 * Пустой слот скрыт, пока следующая планета не войдёт в кадр.
 */
export function usePlanetMotion(slot: number) {
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const origin = planetScheduleOrigin(
    flightMotionConfig.flightCycle * flightMotionConfig.startPhase,
    flightMotionConfig.approachDistance,
  );

  useFrame(({ camera, size, clock }) => {
    const mesh = meshRef.current;

    if (!mesh) {
      return;
    }

    const spec = planetForSlot(slot, flightMotion.progress, origin);

    if (!spec) {
      mesh.visible = false;
      return;
    }

    const planet = samplePlanetApproach(flightMotion.progress, spec);

    mesh.visible = planet.inFrame;
    cameraView.place(
      mesh.position,
      camera,
      size,
      planet.distance,
      planet.offsetX,
      planet.offsetY,
    );
    mesh.scale.setScalar(planet.scale);
    mesh.rotation.y = clock.elapsedTime * spec.spin;

    const perspective = camera as PerspectiveCamera;
    if (
      planetOverlapsShip(planet, {
        aspect: size.width / Math.max(size.height, 1),
        fov: perspective.fov,
        shipOffsetX: spaceShipView.offsetX,
        shipOffsetY: spaceShipView.offsetY,
      })
    ) {
      flightMotion.ignite();
    }

    const material = materialRef.current;

    if (!material) {
      return;
    }

    material.depthWrite = planet.opacity > 0.95;
    material.uniforms.uBands.value = spec.bands;
    material.uniforms.uHue.value = spec.hue;
    material.uniforms.uOpacity.value = planet.opacity;
    material.uniforms.uSeed.value = spec.seed;
    material.uniforms.uTime.value = clock.elapsedTime;
  });

  return { meshRef, materialRef };
}
