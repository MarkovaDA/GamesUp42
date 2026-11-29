import { flightMotionConfig } from '@/components/SpaceShip/config';
import { spaceShipControl } from '@/components/SpaceShip/constants';
import { FlightMotionService } from '@/components/SpaceShip/services/FlightMotionService';

export const flightMotion = new FlightMotionService(
  flightMotionConfig,
  spaceShipControl.speed,
);
