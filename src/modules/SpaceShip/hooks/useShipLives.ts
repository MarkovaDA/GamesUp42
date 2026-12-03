import { useEffect, useState } from 'react';
import { spaceShipLives } from '@/modules/SpaceShip/constants';
import { useFlightMotion } from '@/modules/SpaceShip/providers';

/**
 * Remaining conditional lives for the control panel.
 * Drops as soon as the hull starts burning; stays in sync after the return.
 * Оставшиеся условные жизни для панели управления.
 * Падают сразу, когда корпус начинает гореть; после возврата остаются согласованными.
 */
export function useShipLives() {
  const flightMotion = useFlightMotion();
  const [lives, setLives] = useState(spaceShipLives.start);

  useEffect(() => {
    let frame = 0;

    const tick = () => {
      const spent =
        flightMotion.returns + (flightMotion.burning || flightMotion.swallowing ? 1 : 0);
      
      const next = Math.max(0, spaceShipLives.start - spent);
      
      setLives((current) => (current === next ? current : next));
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [flightMotion]);

  return lives;
}
