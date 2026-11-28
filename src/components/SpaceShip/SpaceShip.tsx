import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Box3, Mesh, Vector3, type Group } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sceneCamera } from '@/components/Scene/constants';
import { spaceShipAppear, spaceShipControl, spaceShipTransform, spaceShipView } from '@/components/SpaceShip/constants';
import { advanceForward, forwardProgress, forwardThrust, shipMotion, startForward, stopForward } from '@/components/SpaceShip/motion';
import shipModelUrl from '@/components/SpaceShip/model/spaceship.glb?url';
import { placeInCameraView } from '@/utils/view';

// TODO: refactor this code
const courseX = spaceShipControl.targetX - spaceShipView.offsetX;
const courseY = spaceShipControl.targetY - spaceShipView.offsetY;
const flightAngle = Math.atan2(courseY, courseX);

function inView(offset: number) {
  return Math.min(spaceShipView.limit, Math.max(-spaceShipView.limit, offset));
}

type HullKey = 'up' | 'down' | 'left' | 'right';

function hullKey(event: KeyboardEvent): HullKey | null {
  const code = event.code || event.key;

  switch (code) {
    case 'ArrowUp':
    case 'Up':
      return 'up';
    case 'ArrowDown':
    case 'Down':
      return 'down';
    case 'ArrowLeft':
    case 'Left':
      return 'left';
    case 'ArrowRight':
    case 'Right':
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
 * Near parallax layer. The hull accelerates to its forward point inside the frame and holds that nose.
 * Holding ArrowUp pushes it farther along the course, closer to the camera, and speeds the stars.
 * With Shift held, the arrows pitch and bank the hull, then ease back on release.
 * Ближний слой параллакса. Корабль разгоняется до передней точки внутри кадра и держит нос по курсу. Стрелка вверх толкает его дальше по курсу, ближе к камере, и ускоряет звёзды. С зажатым Shift стрелки поворачивают корпус.
 */
export function SpaceShip() {
  const gltf = useLoader(GLTFLoader, shipModelUrl);
  const model = useMemo(() => {
    const clone = gltf.scene.clone();
    const center = new Box3().setFromObject(clone).getCenter(new Vector3());

    clone.position.sub(center);
    clone.traverse((node) => {
      if (!(node instanceof Mesh)) {
        return;
      }

      node.renderOrder = 10;
      const materials = Array.isArray(node.material) ? node.material : [node.material];

      for (const material of materials) {
        material.transparent = true;
        material.depthWrite = true;
        material.opacity = 1;
      }
    });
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

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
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
    const thrust = forwardThrust();
    const arrowing = hullHeld.current.up && !shiftHeld.current ? 1 : 0;
    const boost = Math.max(thrust, arrowing);
    const run = Math.min(1, forwardProgress() / shipMotion.shipRun);
    const coast = Math.min(
      spaceShipControl.hold,
      spaceShipControl.hold * (0.12 + 0.3 * run + 0.58 * run * run),
    );
    const surge = shipMotion.arrowLead * boost;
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
      spaceShipView.distance +
        (spaceShipControl.targetDistance - spaceShipView.distance) * coast -
        boost * shipMotion.arrowClose,
      inView(
        spaceShipView.offsetX +
          courseX * (coast + surge) +
          spaceShipAppear.offsetX * (1 - eased),
      ),
      inView(
        spaceShipView.offsetY +
          courseY * (coast + surge) +
          spaceShipAppear.offsetY * (1 - eased),
      ),
      { forward, right, up },
    );

    groupRef.current.rotation.set(
      0,
      spaceShipTransform.rotation[1],
      -flightAngle + spaceShipTransform.noseDrop,
    );
    attitudeRef.current?.rotation.set(bank.current, 0, pitch.current);
    groupRef.current.scale.setScalar(
      spaceShipTransform.scale * eased * (1 + boost * shipMotion.arrowGrow),
    );
  }, -1);

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 8]} intensity={2.2} />
      <group ref={groupRef} renderOrder={5} scale={0}>
        <group ref={attitudeRef}>
          <primitive object={model} />
        </group>
      </group>
    </>
  );
}
