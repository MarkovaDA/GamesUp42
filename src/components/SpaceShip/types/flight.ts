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
  flightCycle: number;
  starFlow: number;
  starBoost: number;
}>;

/** Steering aim that chooses through the sun (0) or past it (±1). / Прицел рулём: сквозь солнце (0) или мимо (±1). */
export type FlybyAim = {
  x?: number;
  y?: number;
};

export type FlybySample = {
  bank: number;
  courseX: number;
  courseY: number;
  progress: number;
  x: number;
  y: number;
};
