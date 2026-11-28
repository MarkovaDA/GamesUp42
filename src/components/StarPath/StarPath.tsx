import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { type Points } from 'three';
import { forwardThrust, forwardVelocity, shipMotion } from '@/components/SpaceShip/motion';
import { starFieldMaterial, starFieldSpin, starFieldUniforms } from '@/components/StarPath/materials';
import { createStarfieldGeometry } from '@/utils/starfield';

/**
 * Far parallax layer. The star field stays around the camera and scrolls forever.
 * Дальний слой параллакса. Звёзды остаются вокруг камеры и прокручиваются без конца.
 */
export function StarPath() {
  const pointsRef = useRef<Points>(null);

  const geometry = useMemo(() => createStarfieldGeometry(), []);

  useFrame(({ camera, clock }, delta) => {
    if (!pointsRef.current) {
      return;
    }

    const thrust = forwardThrust();
    const step = Math.min(delta, 0.1);

    starFieldUniforms.uFly.value +=
      shipMotion.starFlow * forwardVelocity() * (1 + thrust * shipMotion.starBoost) * step;
    pointsRef.current.position.copy(camera.position);
    pointsRef.current.scale.setScalar(1 + thrust * shipMotion.starScale * 0.2);
    pointsRef.current.rotation.y = clock.elapsedTime * starFieldSpin;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial {...starFieldMaterial} />
    </points>
  );
}
