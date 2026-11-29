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
  driftLead: number;
  driftResponse: number;
  encounterDuration: number;
  encounterBoost: number;
  flightCycle: number;
  starFlow: number;
  starBoost: number;
}>;

export type FlybySample = {
  bank: number;
  courseX: number;
  courseY: number;
  progress: number;
  x: number;
  y: number;
};
