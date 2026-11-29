import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3, type Points, type ShaderMaterial } from 'three';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { flightMotion } from '@/components/SpaceShip/services';
import { starLayers, type StarLayerSpec } from '@/components/StarPath/layers';
import { createStarFieldMaterial } from '@/components/StarPath/materials';
import { parallaxEnabled } from '@/constants/parallax';
import { createStarfieldGeometry } from '@/utils/starfield';

function wrap(value: number, span: number) {
  const next = value % span;
  return next < 0 ? next + span : next;
}

type StarLayerProps = {
  layer: StarLayerSpec;
};

function StarLayer({ layer }: StarLayerProps) {
  const pointsRef = useRef<Points>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const geometry = useMemo(
    () => createStarfieldGeometry(layer.count, layer.radius, layer.size),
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
    const offset = materialRef.current?.uniforms.uOffset?.value as Vector3 | undefined;
    const span = materialRef.current?.uniforms.uSpan?.value as number | undefined;

    if (offset && span) {
      const step = Math.min(delta, 0.1);
      const thrust = flightMotion.thrust;
      const velocity = flightMotion.velocity;
      const layerSpeed = parallaxEnabled ? layer.speed : 1;
      const flow =
        flightMotionConfig.starFlow *
        layerSpeed *
        velocity *
        (1 + thrust * flightMotionConfig.starBoost) *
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

  return (
    <points ref={pointsRef} geometry={geometry} renderOrder={0}>
      <shaderMaterial ref={materialRef} {...material} />
    </points>
  );
}

/**
 * Far parallax layers. Each shell scrolls forever, and nearer shells move faster.
 * Дальние слои параллакса. Каждый слой идёт без конца, ближние быстрее дальних.
 */
export function StarPath() {
  return (
    <>
      {starLayers.map((layer) => (
        <StarLayer key={layer.radius} layer={layer} />
      ))}
    </>
  );
}
