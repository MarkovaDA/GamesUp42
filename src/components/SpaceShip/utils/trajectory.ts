import {
  spaceShipControl,
  spaceShipView,
} from '@/components/SpaceShip/constants';
import type { FlybySample } from '@/components/SpaceShip/types';
import { smoothStep, smoothStepSlope } from '@/utils/math';

/**
 * Cubic Bézier curve for one coordinate. The curve starts at `from`, ends at `to`,
 * and bends toward the `approach` and `pass` control points without passing through them.
 * Кубическая кривая Безье для одной координаты. Начинается в `from`, заканчивается в `to`
 * и изгибается к контрольным точкам `approach` и `pass`, не проходя через них.
 */
function cubic(from: number, approach: number, pass: number, to: number, progress: number) {
  const remaining = 1 - progress;
  return (
    remaining ** 3 * from +
    3 * remaining ** 2 * progress * approach +
    3 * remaining * progress ** 2 * pass +
    progress ** 3 * to
  );
}

/**
 * Rate of change of `cubic` at `progress`, that is, the direction the curve runs in.
 * Скорость изменения `cubic` в точке `progress`, то есть направление, в котором идёт кривая.
 */
function cubicSlope(from: number, approach: number, pass: number, to: number, progress: number) {
  const remaining = 1 - progress;
  return (
    3 * remaining ** 2 * (approach - from) +
    6 * remaining * progress * (pass - approach) +
    3 * progress ** 2 * (to - pass)
  );
}

/**
 * Ship position, bank, and direction of travel on the flyby path past the sun.
 * Положение, крен и направление движения корабля на траектории пролёта мимо солнца.
 *
 * @param encounter Flyby progress from 0 to 1, from `flightMotion.encounter`.
 * Прогресс пролёта от 0 до 1 из `flightMotion.encounter`.
 * @returns Screen offsets `x`/`y`, bank angle, eased progress, and `courseX`/`courseY`:
 * how fast the ship crosses the screen at this point; 0 at the start and the end.
 * Экранные смещения `x`/`y`, угол крена, сглаженный прогресс и `courseX`/`courseY`:
 * насколько быстро корабль пересекает экран в этой точке; в начале и в конце равны 0.
 */
export function sampleFlyby(encounter: number): FlybySample {
  const progress = smoothStep(encounter);
  const easing = smoothStepSlope(encounter);
  const xPoints = [
    spaceShipView.offsetX,
    spaceShipControl.approachX,
    spaceShipControl.passX,
    spaceShipControl.leaveX,
  ] as const;
  const yPoints = [
    spaceShipView.offsetY,
    spaceShipControl.approachY,
    spaceShipControl.passY,
    spaceShipControl.leaveY,
  ] as const;

  return {
    progress,
    bank: Math.sin(Math.PI * progress) * spaceShipControl.flybyBank,
    x: cubic(...xPoints, progress),
    y: cubic(...yPoints, progress),
    courseX: cubicSlope(...xPoints, progress) * easing,
    courseY: cubicSlope(...yPoints, progress) * easing,
  };
}

/**
 * Hull opacity over one flight cycle: fades in at the start and fades out at the end.
 * Прозрачность корпуса за цикл полёта: плавно появляется в начале и исчезает в конце.
 *
 * @param phase Cycle phase from 0 to 1. / Фаза цикла от 0 до 1.
 * @returns Opacity from 0 to 1. / Непрозрачность от 0 до 1.
 */
export function phaseVisibility(phase: number) {
  const edge = 0.07;
  const fade = Math.min(1, phase / edge, (1 - phase) / edge);
  return smoothStep(fade);
}
