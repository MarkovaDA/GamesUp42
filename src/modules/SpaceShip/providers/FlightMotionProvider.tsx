import { createContext, useContext, useRef, type ReactNode } from 'react';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { spaceShipControl } from '@/modules/SpaceShip/constants';
import { FlightMotionService } from '@/modules/SpaceShip/services/FlightMotionService';

const FlightMotionContext = createContext<FlightMotionService | null>(null);

/**
 * One flight for the whole scene. The keyboard and the frame clock share this instance.
 * Один полёт на всю сцену. Клавиатура и тик кадра используют один и тот же экземпляр.
 */
export function FlightMotionProvider({ children }: { children: ReactNode }) {
  const flightRef = useRef<FlightMotionService | null>(null);

  if (!flightRef.current) {
    flightRef.current = new FlightMotionService(
      flightMotionConfig,
      spaceShipControl.speed,
    );
  }

  return (
    <FlightMotionContext.Provider value={flightRef.current}>
      {children}
    </FlightMotionContext.Provider>
  );
}

/** Flight shared by the ship, the sun, the planets, and the boost key. / Полёт, общий для корабля, солнца, планет и клавиши ускорения. */
export function useFlightMotion() {
  const flight = useContext(FlightMotionContext);

  if (!flight) {
    throw new Error('Flight motion is only available inside the scene');
  }

  return flight;
}
