import { useRef } from 'react';
import type { Group } from 'three';
import {
  useShipAnimation,
  useShipControls,
  useShipModel,
} from '@/components/SpaceShip/hooks';

/**
 * Spaceship scene node. Input, model preparation, and animation live in separate hooks.
 * Узел корабля в сцене. Управление, подготовка модели и анимация вынесены в отдельные хуки.
 */
export function SpaceShip() {
  const groupRef = useRef<Group>(null);
  const attitudeRef = useRef<Group>(null);
  const controls = useShipControls();
  const { model, setOpacity } = useShipModel();

  useShipAnimation({ attitudeRef, controls, groupRef, setOpacity });

  return (
    <group ref={groupRef} renderOrder={5} scale={0}>
      <group ref={attitudeRef}>
        <primitive object={model} />
      </group>
    </group>
  );
}
