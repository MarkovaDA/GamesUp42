import type { FlightMotionConfig } from '@/components/SpaceShip/types';

export const flightMotionConfig = {
  /** Longest frame step in seconds; longer pauses are cut to it so nothing jumps. / Самый длинный шаг кадра в секундах; более долгие паузы обрезаются, чтобы ничего не прыгало. */
  maxStep: 0.1,
  /** Where in the first flight cycle the flight starts, from 0 to 1. / С какой точки первого цикла начинается полёт, от 0 до 1. */
  startPhase: 0.2,
  duration: 2.6,
  cruiseAcceleration: 0.4,
  deceleration: 2.6,
  cruiseSpeed: 0.08,
  boostSpeed: 3.4,
  boostAcceleration: 2.2,
  boostKick: 0.15,
  thrustRise: 2.2,
  thrustFall: 2.4,
  /** Distance flown for the whole sun pass; ~15s at cruise to dodge, faster with boost. / Путь на весь пролёт; ~15с на крейсере, чтобы успеть увернуться, быстрее с ускорением. */
  approachDistance: 0.9,
  /** Encounter progress when the ship meets the sun. / Прогресс encounter в момент встречи с солнцем. */
  passAt: 0.62,
  flightCycle: 9,
  starFlow: 42,
  starBoost: 2.6,
} as const satisfies FlightMotionConfig;
