import { useRef } from 'react';
import type { Group } from 'three';
import {
  useShipAnimation,
  useShipControls,
  useShipModel,
} from '@/components/SpaceShip/hooks';

/**
 * Spaceship scene node. Input, model, and animation live in separate hooks.
 * Flight ticking belongs to the scene `FlightClock`.
 * Узел корабля в сцене. Ввод, модель и анимация — в отдельных хуках.
 * Тик полёта принадлежит сценическому `FlightClock`.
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
