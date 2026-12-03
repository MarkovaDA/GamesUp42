import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Euler, Quaternion, Vector2, Vector3, type PerspectiveCamera } from 'three';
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
import {
  cameraYawForNose,
  evaluateSunMeeting,
  phaseVisibility,
  sampleHullBurn,
  yawInView,
} from '@/modules/SpaceShip/utils';
import type { ShipAnimationOptions, SunAim } from '@/modules/SpaceShip/types';
import { cameraView, parallaxEnabled } from '@/modules/Scene';
import { clampUnit } from '@/shared/utils/math';

function createAnimationState() {
  return {
    elapsed: 0,
    /** Last seen return count, so a new return replays the arrival. / Последний виденный счётчик возвратов, чтобы новый возврат снова проиграл появление. */
    returns: 0,
    nose: new Vector3(),
    nosePoint: new Vector3(),
    noseScreen: new Vector2(),
    /** Ship pose where the nose met the disk. / Поза корабля, где нос коснулся диска. */
    touch: { x: 0, y: 0, distance: spaceShipView.distance },
    /** Seconds the hull has been sitting on the black center, or −1 before that. / Секунды, которые корпус стоит на чёрном центре, или −1 до этого. */
    swallowHold: -1,
    /** Hull orientation in the chase frame. / Ориентация корпуса в кадре преследования. */
    flight: new Quaternion(),
    /** View lagging behind the hull, settling on the tail. / Вид, который отстаёт от корпуса и садится на хвост. */
    chase: new Quaternion(),
    /** Hull orientation shown this frame, chase removed. / Ориентация корпуса в этом кадре, без уже догнанного вида. */
    shown: new Quaternion(),
    /** Scratch turn for one control step or the swallow tumble. / Временный поворот на шаг управления или кувырок засасывания. */
    turn: new Quaternion(),
    euler: new Euler(),
    axis: new Vector3(),
    /** Current nose yaw speed, radians per second. / Текущая скорость рыскания носа, радианы в секунду. */
    yawVelocity: 0,
    /**
     * Lasting Shift spin around the hull's own axes. The chase does not unwind it.
     * Свободный Spin по Shift вокруг осей корпуса. Догоняющий вид его не снимает.
     */
    hullSpin: new Quaternion(),
    /** Horizontal camera yaw following the course, radians. / Горизонтальный рыск камеры вслед за курсом, радианы. */
    cameraYaw: 0,
    /** Group rotation before the camera yaw is added. / Поворот группы до добавления рыскания камеры. */
    baseGroup: new Quaternion().setFromEuler(new Euler(0, -Math.PI / 2, 0)),
  };
}

/**
 * Turns `orientation` around a local axis by `angle` radians.
 * Поворачивает `orientation` вокруг локальной оси на `angle` радиан.
 */
function turnLocal(
  orientation: Quaternion,
  axis: Vector3,
  x: number,
  y: number,
  z: number,
  angle: number,
  turn: Quaternion,
) {
  if (angle === 0) {
    return;
  }

  axis.set(x, y, z);
  turn.setFromAxisAngle(axis, angle);
  orientation.multiply(turn);
}

/**
 * Animates the ship every frame: station place, stick turns, chase view, heading.
 * Shift spins the hull around its own axes and leaves it there. The camera yaws with the course and settles behind the tail.
 * Sun through / past is decided by `evaluateSunMeeting` from lasting aim.
 * A close black hole tugs the hull, then swallows it after the nose has sat in the black center.
 * Каждый кадр анимирует корабль: станция, повороты ручки, догоняющий вид, курс.
 * Shift крутит корпус вокруг своих осей и оставляет его так. Камера рыскает вместе с курсом и садится в хвост.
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
      state.flight.identity();
      state.chase.identity();
      state.hullSpin.identity();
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
      // Lasting spin around the hull's own axes. It stays after the key is released.
      // Свободное вращение вокруг осей корпуса. Остаётся после отпускания клавиши.
      const spinStep = spaceShipControl.attitudeSpin * step;
      turnLocal(state.hullSpin, state.axis, 1, 0, 0, -moveX * spinStep, state.turn);
      turnLocal(state.hullSpin, state.axis, 0, 0, 1, -moveY * spinStep, state.turn);
    } else {
      // Aim only for through / past — hull stays on its screen station.
      // Только прицел для сквозь / мимо — корпус остаётся на своей станции.
      const aimStep = spaceShipControl.aimRate * step;
      aimRef.current.x = clampUnit(aimRef.current.x + moveX * aimStep);
    }

    const approach = blackHoleEncounter(flightMotion.chanceTime);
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

    // Yaw is around the view's up, not the hull's. A rolled or pitched ship
    // keeps screen-left on the left key.
    // Рыскание вокруг верха кадра, не вокруг корпуса. После крена или тангажа
    // левая клавиша по-прежнему уводит нос влево по экрану.
    const yawTarget = spinMode ? 0 : -moveX * spaceShipControl.yawRate;
    const yawBlend = 1 - Math.exp(-step / spaceShipControl.yawEase);
    state.yawVelocity += (yawTarget - state.yawVelocity) * yawBlend;
    const yawDelta = state.yawVelocity * step;
    const yawStep = Math.min(Math.abs(yawDelta), spaceShipControl.yawStep);
    yawInView(state.flight, Math.sign(yawDelta) * yawStep, state.turn);

    const follow = 1 - Math.exp(-step / spaceShipControl.chaseLag);
    state.chase.slerp(state.flight, follow);
    state.nose.set(-1, 0, 0).applyQuaternion(state.chase).applyQuaternion(state.baseGroup);
    state.cameraYaw = cameraYawForNose(state.nose.x, state.nose.z, state.cameraYaw);
    camera.rotation.set(0, state.cameraYaw, 0);
    camera.updateMatrixWorld();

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
      group.rotation.set(
        spaceShipTransform.rotation[0],
        spaceShipTransform.rotation[1] - state.cameraYaw,
        spaceShipTransform.rotation[2],
      );
      group.scale.setScalar(spaceShipTransform.scale * appearance * collapse * fall);
      // What the chase has not caught yet. Settled, this is identity: tail toward the camera.
      // То, что вид ещё не догнал. Когда догнал — единичная ориентация: хвост к камере.
      const attitude = attitudeRef.current;
      if (attitude) {
        state.shown.copy(state.chase).invert().multiply(state.flight);
        state.shown.multiply(state.hullSpin);
        if (tumble !== 0) {
          state.euler.set(-tumble, 0, -tumble * 0.35);
          state.turn.setFromEuler(state.euler);
          state.shown.multiply(state.turn);
        }
        attitude.quaternion.copy(state.shown);
      }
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

    flightMotion.setHeading(state.nose.x, state.nose.y, state.nose.z);

    setHull(visibility * burn.hull * (fallPose?.hull ?? 1), burn.heat);
  });
}
