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
import { phaseVisibility, sampleFlyby } from '@/components/SpaceShip/utils';
import type { ShipAnimationOptions } from '@/components/SpaceShip/types';
import { parallaxEnabled } from '@/constants/parallax';
import { placeInCameraView } from '@/utils/view';

function clampUnit(value: number) {
  return Math.min(1, Math.max(-1, value));
}

function createAnimationState() {
  return {
    bank: 0,
    elapsed: 0,
    forward: new Vector3(),
    nose: new Vector3(),
    noseQuaternion: new Quaternion(),
    pitch: 0,
    pitchHold: 0,
    right: new Vector3(),
    rollHold: 0,
    up: new Vector3(),
    yaw: 0,
  };
}

/**
 * Animates the ship every frame. On reaching the sun: through (no steer) or past
 * (with steer); then the ship keeps going forward and the sun is left behind.
 * Каждый кадр анимирует корабль. По достижении солнца: сквозь (без руля) или мимо
 * (с рулём); дальше корабль летит вперёд, а солнце остаётся позади.
 *
 * Must be called inside the react-three-fiber `<Canvas>`, together with
 * `useFlightSimulation`, which advances `flightMotion`. It sets the flight heading
 * on `flightMotion`, which the star layers use to scroll.
 * Вызывается только внутри `<Canvas>` из react-three-fiber, вместе с
 * `useFlightSimulation`, который продвигает `flightMotion`. Задаёт направление полёта
 * в `flightMotion`, по которому прокручиваются слои звёзд.
 *
 * @param options.groupRef Outer group that is positioned and scaled in the scene.
 * Внешняя группа, которую размещают и масштабируют в сцене.
 * @param options.attitudeRef Inner group that receives roll, yaw, and pitch.
 * Внутренняя группа, которая получает крен, рысканье и наклон носа.
 * @param options.controls Keyboard state from `useShipControls`.
 * Состояние клавиатуры из `useShipControls`.
 * @param options.setOpacity Fades the hull; comes from `useShipModel`.
 * Меняет прозрачность корпуса; берётся из `useShipModel`.
 */
export function useShipAnimation({
  attitudeRef,
  controls,
  groupRef,
  setOpacity,
}: ShipAnimationOptions) {
  const stateRef = useRef(createAnimationState());
  const aimRef = useRef({ x: 0, y: 0, locked: false });

  useFrame(({ camera, size }, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const state = stateRef.current;
    const held = controls.held.current;
    const attitudeMode = controls.shift.current;
    const step = Math.min(delta, flightMotionConfig.maxStep);
    const encounter = flightMotion.encounter;

    state.elapsed = Math.min(state.elapsed + delta, spaceShipAppear.duration);
    const appear = state.elapsed / spaceShipAppear.duration;
    const appearance = 1 - (1 - appear) ** 3;
    const flightPhase = parallaxEnabled ? flightMotion.phase : spaceShipView.fixedPhase;
    const visibility = phaseVisibility(flightPhase) * appearance;

    if (attitudeMode) {
      const attitudeStep = spaceShipControl.attitudeRate * step;
      state.rollHold = clampUnit(
        state.rollHold + (Number(held.right) - Number(held.left)) * attitudeStep,
      );
      state.pitchHold = clampUnit(
        state.pitchHold + (Number(held.up) - Number(held.down)) * attitudeStep,
      );
    }

    const steerX = state.rollHold;
    const steerY = state.pitchHold;
    const turn = attitudeMode ? 0 : Number(held.right) - Number(held.left);

    if (!aimRef.current.locked) {
      aimRef.current.x = attitudeMode ? steerX : turn;
      aimRef.current.y = steerY;
      if (encounter >= spaceShipControl.passAt) {
        aimRef.current.locked = true;
      }
    }

    const flyby = sampleFlyby(encounter, aimRef.current);
    const pitchTarget = clampUnit(steerY + flyby.courseY * spaceShipControl.courseFollow);
    const yawTarget = clampUnit(turn + flyby.courseX * spaceShipControl.courseFollow);
    const pitchBlend = 1 - Math.exp(-spaceShipTransform.pitchResponse * step);
    const bankBlend = 1 - Math.exp(-spaceShipTransform.bankResponse * step);

    state.pitch += (pitchTarget - state.pitch) * pitchBlend;
    state.bank += (steerX - state.bank) * bankBlend;
    state.yaw += (yawTarget - state.yaw) * bankBlend;

    placeInCameraView(
      group.position,
      camera,
      size,
      spaceShipView.distance,
      flyby.x,
      flyby.y,
      state,
    );

    group.rotation.set(...spaceShipTransform.rotation);
    attitudeRef.current?.rotation.set(
      -state.bank * spaceShipTransform.bank - flyby.bank,
      -state.yaw * spaceShipTransform.yaw,
      -state.pitch * spaceShipTransform.pitch,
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
