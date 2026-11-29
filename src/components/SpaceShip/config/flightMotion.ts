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
  /** How far the hull leans toward its nose per unit of speed. / Насколько корпус смещается по носу на единицу скорости. */
  driftLead: 1,
  /** How fast the hull settles back after a turn, per second. / Как быстро корпус возвращается после поворота, в секунду. */
  driftResponse: 3,
  /** Seconds the sun flyby takes at cruise speed. / Длительность пролёта мимо солнца на крейсерской скорости, в секундах. */
  encounterDuration: 14,
  /** How many times faster the flyby goes at full boost. / Во сколько раз быстрее идёт пролёт при полном ускорении. */
  encounterBoost: 3,
  flightCycle: 9,
  starFlow: 42,
  starBoost: 2.6,
} as const satisfies FlightMotionConfig;
