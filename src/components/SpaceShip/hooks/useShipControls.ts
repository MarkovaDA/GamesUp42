import { useEffect, useRef } from 'react';
import { flightMotion } from '@/components/SpaceShip/services';
import type {
  HeldControls,
  HullKey,
  ShipControls,
} from '@/components/SpaceShip/types';

const releasedControls: HeldControls = {
  up: false,
  down: false,
  left: false,
  right: false,
};

function hullKey(event: KeyboardEvent): HullKey | null {
  switch (event.code || event.key) {
    case 'ArrowUp':
    case 'Up':
      return 'up';
    case 'ArrowDown':
    case 'Down':
      return 'down';
    case 'ArrowLeft':
    case 'Left':
      return 'left';
    case 'ArrowRight':
    case 'Right':
      return 'right';
    default:
      return null;
  }
}

function isShift(event: KeyboardEvent) {
  return event.key === 'Shift' || event.code === 'ShiftLeft' || event.code === 'ShiftRight';
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
}

/**
 * Keyboard controls for the ship.
 * Управление кораблём с клавиатуры.
 *
 * - ArrowUp: accelerate. / Стрелка вверх: ускорение.
 * - ArrowLeft / ArrowRight: yaw the nose and build sun aim (hull stays put).
 *   Стрелки влево и вправо: рыскание носа и прицел на солнце (корпус на месте).
 * - Shift + arrows: free full-turn hull spin (roll / pitch); aim unchanged.
 *   Shift + стрелки: свободный полный оборот корпуса (крен / тангаж); прицел не трогает.
 *
 * Keys are ignored while typing in an input or holding Alt, Ctrl, or Meta.
 * All keys release when the tab is hidden.
 */
export function useShipControls(): ShipControls {
  const held = useRef<HeldControls>({ ...releasedControls });
  const shift = useRef(false);

  useEffect(() => {
    const syncThrust = () => {
      flightMotion.setAccelerating(held.current.up && !shift.current);
    };

    const release = () => {
      held.current = { ...releasedControls };
      shift.current = false;
      flightMotion.setAccelerating(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isEditableTarget(event.target)) {
        return;
      }

      if (isShift(event)) {
        shift.current = true;
        syncThrust();
        return;
      }

      const key = hullKey(event);
      if (!key) {
        return;
      }

      event.preventDefault();
      if (!event.repeat) {
        held.current[key] = true;
        syncThrust();
      }

    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (isShift(event)) {
        held.current = { ...releasedControls };
        shift.current = false;
        syncThrust();
        return;
      }

      const key = hullKey(event);
      if (key) {
        held.current[key] = false;
        syncThrust();
      }

    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        release();
      }

    };

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('keyup', handleKeyUp, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('keyup', handleKeyUp, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      release();
    };
  }, []);

  return { held, shift };
}
