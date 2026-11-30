import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Quaternion, Vector3 } from 'three';
import {
  spaceShipAppear,
  spaceShipControl,
  spaceShipTransform,
  spaceShipView,
} from '@/components/SpaceShip/constants';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { flightMotion } from '@/components/SpaceShip/services';
import { evaluateSunMeeting, phaseVisibility } from '@/components/SpaceShip/utils';
import type { ShipAnimationOptions, SunAim } from '@/components/SpaceShip/types';
import { cameraView } from '@/components/Scene/services';
import { parallaxEnabled } from '@/components/Scene/constants';
import { clampUnit, wrap } from '@/utils/math';

const TAU = Math.PI * 2;

function createAnimationState() {
  return {
    elapsed: 0,
    nose: new Vector3(),
    noseQuaternion: new Quaternion(),
    /** Free lasting roll from Shift, radians. / Свободный крен по Shift, в радианах. */
    spinRoll: 0,
    /** Free lasting pitch from Shift, radians. / Свободный тангаж по Shift, в радианах. */
    spinPitch: 0,
    yaw: 0,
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
  setOpacity,
}: ShipAnimationOptions) {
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

    state.elapsed = Math.min(state.elapsed + delta, spaceShipAppear.duration);
    const appear = state.elapsed / spaceShipAppear.duration;
    const appearance = 1 - (1 - appear) ** 3;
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

    // Without Shift: only the nose yaws; hull is not banked or slid aside.
    // Без Shift: только нос рыскает; корпус не кренится и не уезжает в сторону.
    const turn = spinMode ? 0 : moveX;
    const yawTarget = spinMode ? state.yaw : clampUnit(turn * spaceShipControl.turnYaw);
    const yawBlend = 1 - Math.exp(-spaceShipTransform.yawResponse * step);
    state.yaw += (yawTarget - state.yaw) * yawBlend;

    cameraView.place(
      group.position,
      camera,
      size,
      spaceShipView.distance,
      spaceShipView.offsetX,
      spaceShipView.offsetY,
    );

    group.rotation.set(...spaceShipTransform.rotation);
    // Left key → nose left; right key → nose right.
    // Влево — нос влево; вправо — нос вправо.
    attitudeRef.current?.rotation.set(
      -state.spinRoll,
      state.yaw * spaceShipTransform.yaw,
      -state.spinPitch,
    );
    attitudeRef.current?.updateWorldMatrix(true, false);

    state.nose.set(-1, 0, 0);
    if (attitudeRef.current) {
      state.nose.applyQuaternion(
        attitudeRef.current.getWorldQuaternion(state.noseQuaternion),
      );
    }
    flightMotion.setHeading(state.nose.x, state.nose.y, state.nose.z);

    group.scale.setScalar(spaceShipTransform.scale * appearance);

    setOpacity(visibility);
  });
}
