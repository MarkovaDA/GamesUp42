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
 * - ArrowLeft / ArrowRight: turn the hull. / Стрелки влево и вправо: поворот корпуса.
 * - Shift + arrows: roll (left/right) and pitch (up/down) instead; the chosen
 *   attitude stays after the keys are released.
 *   Shift + стрелки: вместо этого крен (влево/вправо) и наклон носа (вверх/вниз);
 *   выбранное положение сохраняется после отпускания клавиш.
 *   Arrows still held when Shift is released are ignored until pressed again.
 *   Стрелки, удерживаемые при отпускании Shift, игнорируются до повторного нажатия.
 *
 * Keys are ignored while the user types in an input or holds Alt, Ctrl, or Meta.
 * All keys are released when the tab is hidden, so the ship never keeps
 * accelerating after a missed `keyup`.
 * Клавиши не обрабатываются, пока пользователь печатает в поле ввода или держит
 * Alt, Ctrl или Meta. При скрытии вкладки все клавиши отпускаются, чтобы корабль
 * не продолжал разгоняться из-за пропущенного `keyup`.
 *
 * @returns Refs with the held arrow keys and the Shift state; read them inside `useFrame`.
 * Ref с нажатыми стрелками и состоянием Shift; читайте их внутри `useFrame`.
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
        // Arrows held through Shift release must be pressed again,
        // otherwise they would turn or accelerate the ship.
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
