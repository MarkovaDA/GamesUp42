import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3, type Points, type ShaderMaterial } from 'three';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';
import { createStarFieldMaterial } from '@/modules/StarPath/materials';
import type { StarLayerSpec } from '@/modules/StarPath/types';
import { createStarFieldGeometry } from '@/modules/StarPath/utils';
import { parallaxEnabled } from '@/modules/Scene';
import { wrap } from '@/shared/utils/math';

/**
 * Builds one star shell and scrolls it forever against the ship's heading.
 * Nearer shells move faster when parallax is on.
 * Собирает один слой звёзд и бесконечно прокручивает его навстречу курсу корабля.
 * При включённом параллаксе ближние слои движутся быстрее.
 *
 * @param layer Shell size, speed, and look. / Размер, скорость и вид оболочки.
 * @returns Refs and prepared geometry/material for the `<points>` node.
 * Ref-ы и готовые geometry/material для узла `<points>`.
 */
export function useStarLayer(layer: StarLayerSpec) {
  const flightMotion = useFlightMotion();
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const geometry = useMemo(
    () => createStarFieldGeometry(layer.count, layer.radius, layer.size),
    [layer],
  );
  const material = useMemo(
    () =>
      createStarFieldMaterial({
        uOffset: { value: new Vector3() },
        uSpan: { value: layer.radius * 2 },
        uBrightness: { value: layer.brightness },
      }),
    [layer],
  );

  useFrame(({ camera, clock }, delta) => {
    const uniforms = materialRef.current?.uniforms;
    const offset = uniforms?.uOffset?.value as Vector3 | undefined;
    const span = uniforms?.uSpan?.value as number | undefined;

    if (offset && span != null) {
      const step = Math.min(delta, flightMotionConfig.maxStep);
      const layerSpeed = parallaxEnabled ? layer.speed : 1;
      const flow =
        flightMotionConfig.starFlow *
        layerSpeed *
        flightMotion.velocity *
        (1 + flightMotion.thrust * flightMotionConfig.starBoost) *
        step;
      const course = flightMotion.heading;

      offset.x = wrap(offset.x - course.x * flow, span);
      offset.y = wrap(offset.y - course.y * flow, span);
      offset.z = wrap(offset.z - course.z * flow, span);
    }

    if (!pointsRef.current) {
      return;
    }

    pointsRef.current.position.copy(camera.position);
    pointsRef.current.rotation.y = parallaxEnabled ? clock.elapsedTime * layer.spin : 0;
  });

  return { pointsRef, materialRef, geometry, material };
}
