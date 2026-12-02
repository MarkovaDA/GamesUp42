import { useEffect } from 'react';
import { useFlightSimulation } from '@/modules/Scene/hooks';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';

/**
 * Scene-level flight tick and reset. Renders nothing.
 * Тик и сброс полёта на уровне сцены. Ничего не рисует.
 */
export function FlightClock() {
  const flightMotion = useFlightMotion();

  useEffect(() => {
    flightMotion.reset();
  }, [flightMotion]);

  useFlightSimulation();

  return null;
}
