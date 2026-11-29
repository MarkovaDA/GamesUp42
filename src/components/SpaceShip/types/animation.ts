import type { RefObject } from 'react';
import type { Group } from 'three';
import type { ShipControls } from '@/components/SpaceShip/types/controls';

export type ShipAnimationOptions = {
  attitudeRef: RefObject<Group | null>;
  controls: ShipControls;
  groupRef: RefObject<Group | null>;
  setOpacity: (opacity: number) => void;
};
