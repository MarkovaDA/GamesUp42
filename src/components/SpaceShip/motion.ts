import { spaceShipControl } from '@/components/SpaceShip/constants';

export const shipMotion = {
  duration: 2.6,
  acceleration: 4.5,
  deceleration: 2.6,
  cruise: 0.18,
  arrowSpeed: 1,
  arrowAcceleration: 0.8,
  boost: 2.4,
  boostAcceleration: 1.1,
  cameraTravel: 30,
  starLag: 22,
  starScale: 0.55,
  sunMeet: 2.4,
  sunNear: 22,
  sunCenter: 0.55,
};

const forward = {
  playing: false,
  holding: false,
  boosted: false,
  progress: 0,
  velocity: shipMotion.cruise,
};

export function forwardProgress() {
  return forward.progress;
}

export function launchForward() {
  forward.boosted = true;
}

export function startForward() {
  forward.playing = false;
  forward.holding = true;
}

export function stopForward() {
  forward.holding = false;
}

export function advanceForward(delta: number) {
  const step = Math.min(delta, 0.1);

  const active = forward.holding || forward.playing;
  const targetVelocity = Math.max(
    forward.boosted ? shipMotion.boost : 0,
    active ? shipMotion.arrowSpeed : shipMotion.cruise,
  );

  const acceleration = forward.boosted
    ? shipMotion.boostAcceleration
    : forward.holding
      ? shipMotion.arrowAcceleration
      : shipMotion.acceleration;

  if (forward.velocity < targetVelocity) {
    forward.velocity = Math.min(targetVelocity, forward.velocity + acceleration * step);
  } else if (forward.velocity > targetVelocity) {
    forward.velocity = Math.max(targetVelocity, forward.velocity - shipMotion.deceleration * step);
  }

  if (forward.velocity <= 0) {
    return;
  }

  forward.progress += (forward.velocity * spaceShipControl.speed * step) / shipMotion.duration;
}
