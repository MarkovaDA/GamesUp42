import { useEffect, useRef } from 'react';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';
import {
  EditableTag,
  HullKey,
  HullKeyCode,
  ShiftKey,
  type HeldControls,
  type ShipControls,
} from '@/modules/SpaceShip/types';

const releasedControls: HeldControls = {
  [HullKey.Up]: false,
  [HullKey.Down]: false,
  [HullKey.Left]: false,
  [HullKey.Right]: false,
};

function hullKey(event: KeyboardEvent): HullKey | null {
  switch (event.code || event.key) {
    case HullKeyCode.ArrowUp:
    case HullKeyCode.Up:
      return HullKey.Up;
    case HullKeyCode.ArrowDown:
    case HullKeyCode.Down:
      return HullKey.Down;
    case HullKeyCode.ArrowLeft:
    case HullKeyCode.Left:
      return HullKey.Left;
    case HullKeyCode.ArrowRight:
    case HullKeyCode.Right:
      return HullKey.Right;
    default:
      return null;
  }
}

function isShift(event: KeyboardEvent) {
  return (
    event.key === ShiftKey.Shift ||
    event.code === ShiftKey.ShiftLeft ||
    event.code === ShiftKey.ShiftRight
  );
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tag = target.tagName;
  
  return (
    target.isContentEditable ||
    tag === EditableTag.Input ||
    tag === EditableTag.TextArea ||
    tag === EditableTag.Select
  );
}

/**
 * Keyboard controls for the ship.
 * Управление кораблём с клавиатуры.
 *
 * - ArrowUp: accelerate. / Стрелка вверх: ускорение.
 * - ArrowLeft / ArrowRight: yaw through full circles and keep that heading; also build sun aim.
 *   Стрелки влево и вправо: рыскание полными оборотами с фиксацией курса и прицел на солнце.
 * - Shift + arrows: free full-turn hull spin (roll / pitch) either way; aim unchanged.
 *   Shift + стрелки: свободный полный оборот корпуса (крен / тангаж) в любую сторону; прицел не трогает.
 *
 * Listening on the document, so the canvas does not need a click or focus.
 * Keys are ignored while typing in an input or holding Alt, Ctrl, or Meta.
 * All keys release when the tab is hidden.
 * Слушает document, поэтому холст не нужно кликать или фокусировать.
 * Клавиши игнорируются при вводе в поле и при зажатых Alt, Ctrl или Meta.
 * Все клавиши отпускаются, когда вкладка скрыта.
 */
export function useShipControls(): ShipControls {
  const flightMotion = useFlightMotion();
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
  }, [flightMotion]);

  return { held, shift };
}
