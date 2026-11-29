import type { RefObject } from 'react';

export type HullKey = 'up' | 'down' | 'left' | 'right';

export type HeldControls = Record<HullKey, boolean>;

export type ShipControls = {
  held: RefObject<HeldControls>;
  shift: RefObject<boolean>;
};
