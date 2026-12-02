import { useRef } from 'react';
import type { Group } from 'three';
import { EngineFlames } from '@/modules/SpaceShip/components/EngineFlames';
import { HullFire } from '@/modules/SpaceShip/components/HullFire';
import { useShipAnimation, useShipModel } from '@/modules/SpaceShip/hooks';
import type { ShipControls } from '@/modules/SpaceShip/types';

/**
 * Spaceship scene node. Model and animation live in separate hooks.
 * Keyboard input is owned by the scene, so it is live before the model loads.
 * Flight ticking belongs to the scene `FlightClock`.
 * Узел корабля в сцене. Модель и анимация — в отдельных хуках.
 * Клавиатура принадлежит сцене и слушает ещё до загрузки модели.
 * Тик полёта принадлежит сценическому `FlightClock`.
 */
export function SpaceShip({ controls }: { controls: ShipControls }) {
  const groupRef = useRef<Group>(null);
  const attitudeRef = useRef<Group>(null);
  const { model, setHull } = useShipModel();

  useShipAnimation({ attitudeRef, controls, groupRef, setHull });

  return (
    <group ref={groupRef} renderOrder={5} scale={0}>
      <group ref={attitudeRef}>
        <primitive object={model} />
        <HullFire />
        <EngineFlames />
      </group>
    </group>
  );
}
