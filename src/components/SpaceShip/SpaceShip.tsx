import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Box3, Vector3, type Group } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sceneCamera } from '@/components/Scene/constants';
import { spaceShipAppear, spaceShipControl, spaceShipTransform, spaceShipView } from '@/components/SpaceShip/constants';
import { advanceForward, forwardProgress, shipMotion, startForward, stopForward } from '@/components/SpaceShip/motion';
import shipModelUrl from '@/components/SpaceShip/model/spaceship.glb?url';
import { placeInCameraView } from '@/utils/view';

// TODO: refactor this code
const courseX = spaceShipControl.targetX - spaceShipView.offsetX;
const courseY = spaceShipControl.targetY - spaceShipView.offsetY;
const flightAngle = Math.atan2(courseY, courseX);

type HullKey = 'up' | 'down' | 'left' | 'right';

function hullKey(event: KeyboardEvent): HullKey | null {
  switch (event.code) {
    case 'ArrowUp':
      return 'up';
    case 'ArrowDown':
      return 'down';
    case 'ArrowLeft':
      return 'left';
    case 'ArrowRight':
      return 'right';
    default:
      return null;
  }
}

function isShift(event: KeyboardEvent) {
  return event.key === 'Shift' || event.code === 'ShiftLeft' || event.code === 'ShiftRight';
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
}

/**
 * Near parallax layer. Holding ArrowUp raises speed smoothly along the same course.
 * With Shift held, the arrows pitch and bank the hull, then ease back on release.
 * Ближний слой параллакса. Удержание стрелки вверх плавно повышает скорость по той же траектории. С зажатым Shift стрелки поворачивают корпус.
 */
export function SpaceShip() {
  const gltf = useLoader(GLTFLoader, shipModelUrl);
  const model = useMemo(() => {
    const clone = gltf.scene.clone();
    const center = new Box3().setFromObject(clone).getCenter(new Vector3());

    clone.position.sub(center);
    return clone;
  }, [gltf.scene]);
  const groupRef = useRef<Group>(null);
  const attitudeRef = useRef<Group>(null);
  const elapsed = useRef(0);
  const origin = useMemo(() => new Vector3(...sceneCamera.position), []);
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);
  const pitch = useRef(0);
  const bank = useRef(0);
  const shiftHeld = useRef(false);
  const hullHeld = useRef({ up: false, down: false, left: false, right: false });

  // useParallaxScroll - как это работает и должно работать ? кастомный хук по движению кораблика
  // TODO: refactoring: useParallaxScrolling
  useEffect(() => {
    const releaseHull = () => {
      hullHeld.current.up = false;
      hullHeld.current.down = false;
      hullHeld.current.left = false;
      hullHeld.current.right = false;
      shiftHeld.current = false;
    };

    const releaseControls = () => {
      stopForward();
      releaseHull();
    };

    const syncFlight = () => {
      if (hullHeld.current.up && !shiftHeld.current) {
        startForward();
      } else {
        stopForward();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isEditableTarget(event.target)) {
        return;
      }

      if (isShift(event)) {
        shiftHeld.current = true;
        syncFlight();
        return;
      }

      const key = hullKey(event);

      if (!key) {
        return;
      }

      event.preventDefault();

      if (event.repeat) {
        return;
      }

      hullHeld.current[key] = true;

      if (key === 'up') {
        syncFlight();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (isShift(event)) {
        shiftHeld.current = false;
        syncFlight();
        return;
      }

      const key = hullKey(event);

      if (!key) {
        return;
      }

      hullHeld.current[key] = false;

      if (key === 'up') {
        syncFlight();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        releaseControls();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', releaseControls);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', releaseControls);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseControls();
    };
  }, []);

  useFrame(({ camera, size }, delta) => {
    advanceForward(delta);
    camera.getWorldDirection(forward);
    camera.position.copy(origin).addScaledVector(forward, forwardProgress() * shipMotion.cameraTravel);

    if (!groupRef.current) {
      return;
    }

    const appearing = elapsed.current < spaceShipAppear.duration;

    if (appearing) {
      elapsed.current = Math.min(elapsed.current + delta, spaceShipAppear.duration);
    }

    const appear = elapsed.current / spaceShipAppear.duration;
    const eased = 1 - (1 - appear) ** 3;
    const flown = forwardProgress();
    const attitude = shiftHeld.current;
    const pitchSteer = attitude ? Number(hullHeld.current.down) - Number(hullHeld.current.up) : 0;
    const bankSteer = attitude ? Number(hullHeld.current.left) - Number(hullHeld.current.right) : 0;
    const step = Math.min(delta, 0.1);
    const pitchBlend = 1 - Math.exp(-spaceShipTransform.pitchResponse * step);
    const bankBlend = 1 - Math.exp(-spaceShipTransform.bankResponse * step);

    pitch.current += (pitchSteer * spaceShipTransform.pitch - pitch.current) * pitchBlend;
    bank.current += (bankSteer * spaceShipTransform.bank - bank.current) * bankBlend;

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      spaceShipView.distance + (spaceShipControl.targetDistance - spaceShipView.distance) * flown,
      spaceShipView.offsetX + courseX * flown + spaceShipAppear.offsetX * (1 - eased),
      spaceShipView.offsetY + courseY * flown + spaceShipAppear.offsetY * (1 - eased),
      { forward, right, up },
    );

    groupRef.current.rotation.set(
      0,
      spaceShipTransform.rotation[1],
      -flightAngle + spaceShipTransform.noseDrop,
    );
    attitudeRef.current?.rotation.set(bank.current, 0, pitch.current);
    groupRef.current.scale.setScalar(spaceShipTransform.scale * eased);
  }, -1);

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 8]} intensity={2.2} />
      <group ref={groupRef} scale={0}>
        <group ref={attitudeRef}>
          <primitive object={model} />
        </group>
      </group>
    </>
  );
}
