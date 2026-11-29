import type { FlightMotionConfig } from '@/components/SpaceShip/types';

export const flightMotionConfig = {
  /** Longest frame step in seconds; longer pauses are cut to it so nothing jumps. / Самый длинный шаг кадра в секундах; более долгие паузы обрезаются, чтобы ничего не прыгало. */
  maxStep: 0.1,
  /** Where in the first flight cycle the flight starts, from 0 to 1. / С какой точки первого цикла начинается полёт, от 0 до 1. */
  startPhase: 0.2,
  duration: 2.6,
  cruiseAcceleration: 0.4,
  deceleration: 2.6,
  cruiseSpeed: 0.05,
  boostSpeed: 3.4,
  boostAcceleration: 2.2,
  boostKick: 0.15,
  thrustRise: 2.2,
  thrustFall: 2.4,
  /** Distance flown for the whole sun pass; ~25s at cruise, a few seconds with boost. / Путь на весь пролёт солнца; ~25с на крейсере, несколько секунд с ускорением. */
  approachDistance: 0.6,
  flightCycle: 9,
  starFlow: 42,
  starBoost: 2.6,
} as const satisfies FlightMotionConfig;
