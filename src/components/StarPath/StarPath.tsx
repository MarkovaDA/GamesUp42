import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { type Points } from 'three';
import { forwardProgress, shipMotion } from '@/components/SpaceShip/motion';
import { starFieldMaterial, starFieldSpin } from '@/components/StarPath/materials';
import { createStarfieldGeometry } from '@/utils/starfield';

/**
 * Far parallax layer. The stars slip backward more slowly than the ship.
 * Дальний слой параллакса. Звёзды уходят назад медленнее, чем корабль.
 */
export function StarPath() {
  const pointsRef = useRef<Points>(null);

  const geometry = useMemo(() => createStarfieldGeometry(), []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) {
      return;
    }

    const flown = forwardProgress();

    pointsRef.current.position.set(0, 0, flown * shipMotion.starLag);
    pointsRef.current.scale.setScalar(1 + flown * shipMotion.starScale);
    pointsRef.current.rotation.y = clock.elapsedTime * starFieldSpin;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial {...starFieldMaterial} />
    </points>
  );
}
