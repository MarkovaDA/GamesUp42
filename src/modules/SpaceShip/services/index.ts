import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { spaceShipControl } from '@/modules/SpaceShip/constants';
import { FlightMotionService } from '@/modules/SpaceShip/services/FlightMotionService';

export const flightMotion = new FlightMotionService(
  flightMotionConfig,
  spaceShipControl.speed,
);
