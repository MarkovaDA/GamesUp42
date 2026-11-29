import { useRef } from 'react';
import type { Group } from 'three';
import {
  useFlightSimulation,
  useShipAnimation,
  useShipControls,
  useShipModel,
} from '@/components/SpaceShip/hooks';

/**
 * Spaceship scene node. Input, model preparation, and animation live in separate hooks.
 * The ship also advances the shared flight simulation, so the flight starts only
 * after its model has loaded. Render it once.
 * Узел корабля в сцене. Управление, подготовка модели и анимация вынесены в отдельные хуки.
 * Корабль также продвигает общую симуляцию полёта, поэтому полёт начинается только
 * после загрузки его модели. Подключайте один раз.
 */
export function SpaceShip() {
  const groupRef = useRef<Group>(null);
  const attitudeRef = useRef<Group>(null);
  const controls = useShipControls();
  const { model, setOpacity } = useShipModel();

  useFlightSimulation();
  useShipAnimation({ attitudeRef, controls, groupRef, setOpacity });

  return (
    <group ref={groupRef} renderOrder={5} scale={0}>
      <group ref={attitudeRef}>
        <primitive object={model} />
      </group>
    </group>
  );
}
