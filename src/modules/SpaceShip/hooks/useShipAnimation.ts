import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Quaternion, Vector2, Vector3, type PerspectiveCamera } from 'three';
import { blackHolePull } from '@/modules/BlackHole/constants';
import {
  blackHoleDiskRadius,
  blackHoleEncounter,
  blackHoleReachesStation,
  noseTouchesDisk,
  sampleBlackHoleApproach,
  sampleShipPull,
  sampleShipSwallow,
} from '@/modules/BlackHole/utils';
import {
  spaceShipAppear,
  spaceShipControl,
  spaceShipHull,
  spaceShipTransform,
  spaceShipView,
} from '@/modules/SpaceShip/constants';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { useFlightMotion } from '@/modules/SpaceShip/providers';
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
    nosePoint: new Vector3(),
    noseQuaternion: new Quaternion(),
    noseScreen: new Vector2(),
    /** Ship pose where the nose met the disk. / Поза корабля, где нос коснулся диска. */
    touch: { x: 0, y: 0, distance: spaceShipView.distance },
    /** Seconds the hull has been sitting on the black center, or −1 before that. / Секунды, которые корпус стоит на чёрном центре, или −1 до этого. */
    swallowHold: -1,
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
 * A close black hole tugs the hull, then swallows it after the nose has sat in the black center.
 * Каждый кадр анимирует корабль: станция, рыскание носа, Spin по Shift, курс.
 * Сквозь / мимо решает `evaluateSunMeeting` по постоянному прицелу.
 * Близкая чёрная дыра тянет корпус и засасывает его, после того как нос постоял в чёрном центре.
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

    const approach = blackHoleEncounter(encounter);
    const hole = sampleBlackHoleApproach(approach);

    const meeting = evaluateSunMeeting(
      encounter,
      flightMotion.passage,
      aimRef.current,
    );
    // The hole takes a ship that sits in its well. The sun does not burn it first.
    // Дыра забирает корабль, который стоит в её колодце. Солнце не сжигает его раньше.
    const holeTakesShip = blackHoleReachesStation(
      spaceShipView.offsetX,
      spaceShipView.offsetY,
      hole.offsetX,
      hole.offsetY,
    );
    if (meeting && !flightMotion.swallowing && !holeTakesShip) {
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

    let fallPose =
      appearance >= 1 && !flightMotion.burning
        ? flightMotion.swallowing
          ? sampleShipSwallow(
              flightMotion.swallow,
              state.touch.x,
              state.touch.y,
              state.touch.distance,
              hole.offsetX,
              hole.offsetY,
              hole.distance,
            )
          : approach > blackHolePull.pullFrom
            ? sampleShipPull(
                approach,
                spaceShipView.offsetX,
                spaceShipView.offsetY,
                hole.offsetX,
                hole.offsetY,
                spaceShipView.distance,
              )
            : null
        : null;

    const burn = sampleHullBurn(flightMotion.burning ? flightMotion.burn : null);
    const collapse = 1 - (1 - burn.hull) * 0.35;
    const placeShip = (pose: typeof fallPose) => {
      const tumble = pose?.spin ?? 0;
      const stretch = pose?.stretch ?? 0;
      const fall = pose?.scale ?? 1;

      cameraView.place(
        group.position,
        camera,
        size,
        pose ? pose.distance : spaceShipView.distance,
        pose ? pose.offsetX : spaceShipView.offsetX,
        pose ? pose.offsetY : stationY,
      );
      group.rotation.set(...spaceShipTransform.rotation);
      group.scale.setScalar(spaceShipTransform.scale * appearance * collapse * fall);
      // Left key → nose left; right key → nose right.
      // Влево — нос влево; вправо — нос вправо.
      attitudeRef.current?.rotation.set(
        -state.spinRoll - tumble,
        state.yaw,
        -state.spinPitch - tumble * 0.35,
      );
      attitudeRef.current?.scale.set(
        1 + stretch,
        1 - stretch * 0.42,
        1 - stretch * 0.42,
      );
      attitudeRef.current?.updateWorldMatrix(true, false);
    };

    placeShip(fallPose);

    const attitude = attitudeRef.current;

    if (
      attitude &&
      fallPose &&
      !flightMotion.swallowing &&
      !flightMotion.burning &&
      appearance >= 1
    ) {
      state.nosePoint.set(-spaceShipHull.nose * spaceShipHull.contact, 0, 0);
      attitude.localToWorld(state.nosePoint);
      cameraView.screenOffset(state.nosePoint, camera, size, state.noseScreen);
      const aspect = size.width / Math.max(size.height, 1);
      const disk = blackHoleDiskRadius(
        hole.scale,
        hole.distance,
        (camera as PerspectiveCamera).fov,
      );
      const onCenter = noseTouchesDisk(
        state.noseScreen.x,
        state.noseScreen.y,
        hole.offsetX,
        hole.offsetY,
        disk,
        aspect,
      );

      state.swallowHold = onCenter ? Math.max(0, state.swallowHold) + step : -1;

      if (state.swallowHold >= blackHolePull.swallowHold) {
        state.touch.x = fallPose.offsetX;
        state.touch.y = fallPose.offsetY;
        state.touch.distance = fallPose.distance;
        flightMotion.catchHull();
        fallPose = sampleShipSwallow(
          flightMotion.swallow,
          state.touch.x,
          state.touch.y,
          state.touch.distance,
          hole.offsetX,
          hole.offsetY,
          hole.distance,
        );
        placeShip(fallPose);
      }
    }

    state.nose.set(-1, 0, 0);
    if (attitude) {
      state.nose.applyQuaternion(attitude.getWorldQuaternion(state.noseQuaternion));
    }

    flightMotion.setHeading(state.nose.x, state.nose.y, state.nose.z);

    setHull(visibility * burn.hull * (fallPose?.hull ?? 1), burn.heat);
  });
}
