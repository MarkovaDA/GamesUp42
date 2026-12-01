import { useEffect } from 'react';
import { useFlightSimulation } from '@/modules/Scene/hooks';
import { flightMotion } from '@/modules/SpaceShip/services';

/**
 * Scene-level flight tick and reset. Renders nothing.
 * Тик и сброс полёта на уровне сцены. Ничего не рисует.
 */
export function FlightClock() {
  useEffect(() => {
    flightMotion.reset();
  }, []);

  useFlightSimulation();

  return null;
}
