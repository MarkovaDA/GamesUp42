import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Quaternion, Vector3 } from 'three';
import {
  spaceShipAppear,
  spaceShipControl,
  spaceShipTransform,
  spaceShipView,
} from '@/modules/SpaceShip/constants';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';
import { evaluateSunMeeting, phaseVisibility, sampleHullBurn } from '@/modules/SpaceShip/utils';
import type { ShipAnimationOptions, SunAim } from '@/modules/SpaceShip/types';
import { cameraView, parallaxEnabled } from '@/modules/Scene';
import { clampUnit, wrap } from '@/shared/utils/math';

const TAU = Math.PI * 2;

function createAnimationState() {
  return {
    elapsed: 0,
    /** Last seen return count, so a new return replays the arrival. / Последний виденный счётчик возвратов, чтобы новый возврат снова проиграл появление. */
    returns: 0,
    nose: new Vector3(),
    noseQuaternion: new Quaternion(),
    /** Free lasting roll from Shift, radians. / Свободный крен по Shift, в радианах. */
    spinRoll: 0,
    /** Free lasting pitch from Shift, radians. / Свободный тангаж по Shift, в радианах. */
    spinPitch: 0,
    /** Free lasting yaw, radians. Stays after the key is released. / Свободное рыскание, в радианах. Остаётся после отпускания. */
    yaw: 0,
    /** Current nose yaw speed, radians per second. / Текущая скорость рыскания носа, радианы в секунду. */
    yawVelocity: 0,
  };
}

/**
 * Animates the ship every frame: station place, nose yaw, Shift spin, heading.
 * Sun through / past is decided by `evaluateSunMeeting` from lasting aim.
 * Каждый кадр анимирует корабль: станция, рыскание носа, Spin по Shift, курс.
 * Сквозь / мимо решает `evaluateSunMeeting` по постоянному прицелу.
 *
 * Must be called inside the react-three-fiber `<Canvas>`, together with
 * the scene flight clock that advances `flightMotion`.
 * Вызывается только внутри `<Canvas>` из react-three-fiber, вместе с
 * тиком полёта сцены, который продвигает `flightMotion`.
 */
export function useShipAnimation({
  attitudeRef,
  controls,
  groupRef,
  setHull,
}: ShipAnimationOptions) {
  const flightMotion = useFlightMotion();
  const stateRef = useRef(createAnimationState());
  const aimRef = useRef<SunAim>({ x: 0, y: 0 });

  useFrame(({ camera, size }, delta) => {
    const group = groupRef.current;
    
    if (!group) {
      return;
    }

    const state = stateRef.current;
    const held = controls.held.current;
    const spinMode = controls.shift.current;
    const step = Math.min(delta, flightMotionConfig.maxStep);
    const encounter = flightMotion.encounter;

    flightMotion.setAccelerating(Boolean(held.up) && !spinMode);

    if (state.returns !== flightMotion.returns) {
      state.returns = flightMotion.returns;
      state.elapsed = 0;
      state.spinRoll = 0;
      state.spinPitch = 0;
      state.yaw = 0;
      state.yawVelocity = 0;
      aimRef.current.x = 0;
      aimRef.current.y = 0;
    }

    // A return is a new chance: the whole ship climbs in from below the frame.
    // Возвращение — новый шанс: целый корабль поднимается снизу кадра.
    const returning = state.returns > 0;
    const arriveDuration = returning ? spaceShipAppear.riseDuration : spaceShipAppear.duration;
    state.elapsed = Math.min(state.elapsed + delta, arriveDuration);
    const appear = state.elapsed / arriveDuration;
    const eased = 1 - (1 - appear) ** 3;
    const appearance = returning ? 1 : eased;
    const stationY = returning
      ? spaceShipAppear.riseFrom + (spaceShipView.offsetY - spaceShipAppear.riseFrom) * eased
      : spaceShipView.offsetY;
    const flightPhase = parallaxEnabled ? flightMotion.phase : spaceShipView.fixedPhase;
    const visibility = phaseVisibility(flightPhase) * appearance;

    const moveX = Number(held.right) - Number(held.left);
    const moveY = Number(held.up) - Number(held.down);

    if (spinMode) {
      // Free hull spin — full turns around roll / pitch; aim stays put.
      // Свободное вращение корпуса — полные обороты по крену / тангажу; прицел на месте.
      const spinStep = spaceShipControl.attitudeSpin * step;
      state.spinRoll = wrap(state.spinRoll + moveX * spinStep, TAU);
      state.spinPitch = wrap(state.spinPitch + moveY * spinStep, TAU);
    } else {
      // Aim only for through / past — hull stays on its screen station.
      // Только прицел для сквозь / мимо — корпус остаётся на своей станции.
      const aimStep = spaceShipControl.aimRate * step;
      aimRef.current.x = clampUnit(aimRef.current.x + moveX * aimStep);
    }

    const meeting = evaluateSunMeeting(
      encounter,
      flightMotion.passage,
      aimRef.current,
    );
    if (meeting) {
      if (flightMotion.resolvePassage(meeting.hits, meeting.missSide) && !meeting.hits) {
        flightMotion.kickForward(spaceShipControl.dodgeBoost);
      }

    }

    // Without Shift: yaw eases up, coasts through full circles, and eases to a stop.
    // Positive yaw is screen-left, so the right key aims the velocity negative.
    // Без Shift: рыскание мягко набирается, идёт полными оборотами и мягко гаснет.
    // Положительный yaw — влево по экрану, поэтому правая клавиша задаёт отрицательную скорость.
    const yawTarget = spinMode ? 0 : -moveX * spaceShipControl.yawRate;
    const yawBlend = 1 - Math.exp(-step / spaceShipControl.yawEase);
    state.yawVelocity += (yawTarget - state.yawVelocity) * yawBlend;
    const yawDelta = state.yawVelocity * step;
    const yawStep = Math.min(Math.abs(yawDelta), spaceShipControl.yawStep);
    state.yaw = wrap(state.yaw + Math.sign(yawDelta) * yawStep, TAU);

    cameraView.place(
      group.position,
      camera,
      size,
      spaceShipView.distance,
      spaceShipView.offsetX,
      stationY,
    );

    group.rotation.set(...spaceShipTransform.rotation);
    // Left key → nose left; right key → nose right.
    // Влево — нос влево; вправо — нос вправо.
    attitudeRef.current?.rotation.set(-state.spinRoll, state.yaw, -state.spinPitch);
    attitudeRef.current?.updateWorldMatrix(true, false);

    state.nose.set(-1, 0, 0);
    if (attitudeRef.current) {
      state.nose.applyQuaternion(
        attitudeRef.current.getWorldQuaternion(state.noseQuaternion),
      );
    }

    flightMotion.setHeading(state.nose.x, state.nose.y, state.nose.z);

    const burn = sampleHullBurn(flightMotion.burning ? flightMotion.burn : null);
    const collapse = 1 - (1 - burn.hull) * 0.35;
    group.scale.setScalar(spaceShipTransform.scale * appearance * collapse);

    setHull(visibility * burn.hull, burn.heat);
  });
}
