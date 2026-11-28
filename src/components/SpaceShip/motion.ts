import { spaceShipControl } from '@/components/SpaceShip/constants';

export const shipMotion = {
  duration: 2.6,
  acceleration: 0.4,
  deceleration: 2.6,
  run: 3.2,
  shipRun: 5.3,
  arrowSpeed: 3.4,
  arrowAcceleration: 2.2,
  arrowKick: 0.15,
  arrowLead: 0.16,
  arrowClose: 0.6,
  arrowGrow: 0.35,
  cameraTravel: 30,
  starFlow: 42,
  starBoost: 2.6,
  starScale: 0.55,
  sunNear: 20,
};

const forward = {
  holding: false,
  progress: 0,
  velocity: 0.8,
  thrust: 0,
};

export function forwardProgress() {
  return forward.progress;
}

export function forwardVelocity() {
  return forward.velocity;
}

export function forwardThrust() {
  return forward.thrust;
}

export function startForward() {
  forward.holding = true;
  forward.velocity = Math.max(forward.velocity, shipMotion.arrowSpeed * shipMotion.arrowKick);
}

export function stopForward() {
  forward.holding = false;
}

export function advanceForward(delta: number) {
  const step = Math.min(delta, 0.1);

  const accelerating = forward.holding;
  const cap = accelerating ? shipMotion.arrowSpeed : shipMotion.run;
  const acceleration = accelerating ? shipMotion.arrowAcceleration : shipMotion.acceleration;

  if (forward.velocity < cap) {
    forward.velocity = Math.min(cap, forward.velocity + acceleration * step);
  } else if (forward.velocity > cap) {
    forward.velocity = Math.max(cap, forward.velocity - shipMotion.deceleration * step);
  }

  const surging = accelerating;
  const thrustTarget = surging ? 1 : 0;
  const thrustBlend = 1 - Math.exp(-(surging ? 2.2 : 2.4) * step);
  forward.thrust += (thrustTarget - forward.thrust) * thrustBlend;

  if (forward.velocity <= 0) {
    return;
  }

  forward.progress += (forward.velocity * spaceShipControl.speed * step) / shipMotion.duration;
}
