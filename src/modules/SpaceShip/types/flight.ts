export type FlightHeading = Readonly<{
  x: number;
  y: number;
  z: number;
}>;

export type MutableFlightHeading = {
  x: number;
  y: number;
  z: number;
};

export type FlightMotionConfig = Readonly<{
  maxStep: number;
  startPhase: number;
  duration: number;
  cruiseAcceleration: number;
  deceleration: number;
  cruiseSpeed: number;
  boostSpeed: number;
  boostAcceleration: number;
  boostKick: number;
  thrustRise: number;
  thrustFall: number;
  /** Distance flown before the ship has passed the sun, in progress units. / Пройденный путь до пролёта мимо солнца, в единицах progress. */
  approachDistance: number;
  /** Encounter progress when the ship meets the sun. / Прогресс encounter в момент встречи с солнцем. */
  passAt: number;
  flightCycle: number;
  starFlow: number;
  starBoost: number;
}>;

/** How the ship meets the sun. / Как корабль встречается с солнцем. */
export type SunPassage = 'approach' | 'through' | 'past';

/** Lasting sun aim (−1…1). Zero aims at the disk; side aim passes by. / Постоянный прицел на солнце (−1…1). Ноль — в диск; в сторону — мимо. */
export type SunAim = {
  x: number;
  y: number;
};

/** Screen-space aim point used for through / past. / Экранная точка прицела для сквозь / мимо. */
export type AimPoint = {
  x: number;
  y: number;
};

/** Hull look while it burns in the sun. / Вид корпуса, пока он сгорает в солнце. */
export type HullBurnSample = {
  /** 0 cool, 1 white-hot. / 0 холодный, 1 раскалённый добела. */
  heat: number;
  /** Remaining hull, 1 solid to 0 gone. / Оставшийся корпус, от 1 целого до 0. */
  hull: number;
  /** Fire shell strength. / Сила огненной оболочки. */
  flame: number;
};

/** Result of checking aim against the sun at the meeting moment. / Результат проверки прицела по солнцу в момент встречи. */
export type SunMeetingDecision = {
  hits: boolean;
  /** Sign of aim − sun on X (−1 / 0 / +1). / Знак прицел − солнце по X (−1 / 0 / +1). */
  missSide: number;
};
