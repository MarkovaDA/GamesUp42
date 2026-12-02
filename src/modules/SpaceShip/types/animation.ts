import type { RefObject } from 'react';
import type { Group } from 'three';
import type { ShipControls } from '@/modules/SpaceShip/types/controls';

export type ShipAnimationOptions = {
  attitudeRef: RefObject<Group | null>;
  controls: ShipControls;
  groupRef: RefObject<Group | null>;
  setHull: (opacity: number, heat: number) => void;
};
