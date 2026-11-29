import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Quaternion, Vector3 } from 'three';
import {
  spaceShipAppear,
  spaceShipControl,
  spaceShipSway,
  spaceShipTransform,
  spaceShipView,
} from '@/components/SpaceShip/constants';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { flightMotion } from '@/components/SpaceShip/services';
import { phaseVisibility, sampleFlyby } from '@/components/SpaceShip/utils';
import type { ShipAnimationOptions } from '@/components/SpaceShip/types';
import { parallaxEnabled } from '@/constants/parallax';
import { lerp } from '@/utils/math';
import { placeInCameraView } from '@/utils/view';

function clampUnit(value: number) {
  return Math.min(1, Math.max(-1, value));
}

function createAnimationState() {
  return {
    bank: 0,
    drift: new Vector3(),
    driftTarget: new Vector3(),
    elapsed: 0,
    forward: new Vector3(),
    nose: new Vector3(),
    noseQuaternion: new Quaternion(),
    pitch: 0,
    right: new Vector3(),
    up: new Vector3(),
    yaw: 0,
  };
}

/**
 * Animates the ship every frame: appearance, the flyby path past the sun with the nose
 * turned along it, player steering, the lean toward the nose, and hull opacity.
 * Каждый кадр анимирует корабль: появление, пролёт мимо солнца с носом по курсу,
 * управление игроком, смещение по направлению носа и прозрачность корпуса.
 *
 * Must be called inside the react-three-fiber `<Canvas>`, which also renders
 * `<FlightSimulation>` to advance `flightMotion`. It sets the flight heading
 * on `flightMotion`, which the star layers use to scroll.
 * Вызывается только внутри `<Canvas>` из react-three-fiber, где также подключён
 * `<FlightSimulation>`, продвигающий `flightMotion`. Задаёт направление полёта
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

  useFrame(({ camera, size, clock }, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const state = stateRef.current;
    const held = controls.held.current;
    const attitudeMode = controls.shift.current;
    const step = Math.min(delta, flightMotionConfig.maxStep);

    state.elapsed = Math.min(state.elapsed + delta, spaceShipAppear.duration);
    const appear = state.elapsed / spaceShipAppear.duration;
    const appearance = 1 - (1 - appear) ** 3;
    const flightPhase = parallaxEnabled ? flightMotion.phase : spaceShipView.fixedPhase;
    const visibility = phaseVisibility(flightPhase) * appearance;

    const flyby = sampleFlyby(flightMotion.encounter);
    const steerX = attitudeMode ? Number(held.right) - Number(held.left) : 0;
    const steerY = attitudeMode ? Number(held.up) - Number(held.down) : 0;
    const turn = attitudeMode ? 0 : Number(held.right) - Number(held.left);
    const pitchTarget = clampUnit(steerY + flyby.courseY * spaceShipControl.courseFollow);
    const yawTarget = clampUnit(turn + flyby.courseX * spaceShipControl.courseFollow);
    const pitchBlend = 1 - Math.exp(-spaceShipTransform.pitchResponse * step);
    const bankBlend = 1 - Math.exp(-spaceShipTransform.bankResponse * step);

    state.pitch += (pitchTarget - state.pitch) * pitchBlend;
    state.bank += (steerX - state.bank) * bankBlend;
    state.yaw += (yawTarget - state.yaw) * bankBlend;

    const stationDistance = lerp(
      spaceShipView.distance,
      spaceShipControl.targetDistance,
      flightPhase,
    );
    const sway = Math.sin(clock.elapsedTime * spaceShipSway.speed) * spaceShipSway.amount;

    placeInCameraView(
      group.position,
      camera,
      size,
      stationDistance,
      flyby.x + spaceShipAppear.offsetX * (1 - appearance),
      flyby.y + spaceShipAppear.offsetY * (1 - appearance) + sway,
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

    state.driftTarget
      .copy(state.nose)
      .multiplyScalar(flightMotion.velocity * flightMotionConfig.driftLead);
    state.drift.lerp(
      state.driftTarget,
      1 - Math.exp(-flightMotionConfig.driftResponse * step),
    );
    group.position.add(state.drift);

    const flightDistance = Math.max(
      group.position.distanceTo(camera.position),
      spaceShipView.minDistance,
    );
    group.scale.setScalar(
      (spaceShipTransform.scale * appearance * flightDistance) /
        Math.max(stationDistance, spaceShipView.minDistance),
    );

    setOpacity(visibility);
  });
}
