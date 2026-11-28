import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Box3, Mesh, Quaternion, Vector3, type Group, type Material } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { spaceShipAppear, spaceShipControl, spaceShipTransform, spaceShipView } from '@/components/SpaceShip/constants';
import { shipMotion, accelerate, forwardVelocity, setFlightHeading, stopForward } from '@/components/SpaceShip/motion';
import { useParallaxFlight } from '@/components/SpaceShip/useParallaxFlight';
import { parallaxEnabled } from '@/constants/parallax';
import shipModelUrl from '@/components/SpaceShip/model/spaceship.glb?url';
import { placeInCameraView } from '@/utils/view';

function inView(offset: number) {
  return Math.min(spaceShipView.limit, Math.max(-spaceShipView.limit, offset));
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

function passVisibility(phase: number) {
  const edge = 0.07;
  const fadeIn = Math.min(1, phase / edge);
  const fadeOut = Math.min(1, (1 - phase) / edge);
  const fade = Math.min(fadeIn, fadeOut);

  return fade * fade * (3 - 2 * fade);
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
 * Near parallax layer. The nose points straight into the screen and the hull flies forward along that line.
 * It cruises along the nose on its own. Holding ArrowUp speeds that pass and the star layers behind it.
 * ArrowLeft and ArrowRight turn the hull. ArrowUp accelerates the same forward motion.
 * With Shift, left and right roll it and up and down pitch it.
 * Ближний слой параллакса. Нос смотрит прямо в экран, корпус летит вперёд по этой оси.
 * Стрелки влево и вправо поворачивают корпус. Стрелка вверх ускоряет то же движение вперёд.
 * С Shift влево и вправо дают крен, вверх и вниз кренят нос.
 */
export function SpaceShip() {
  const gltf = useLoader(GLTFLoader, shipModelUrl);
  const flight = useParallaxFlight();
  const { model, materials } = useMemo(() => {
    const clone = gltf.scene.clone();
    const center = new Box3().setFromObject(clone).getCenter(new Vector3());
    const hullMaterials: Material[] = [];

    clone.position.sub(center);
    clone.traverse((node) => {
      if (!(node instanceof Mesh)) {
        return;
      }

      node.renderOrder = 10;
      const nodeMaterials = Array.isArray(node.material) ? node.material : [node.material];

      for (const material of nodeMaterials) {
        material.transparent = true;
        material.depthWrite = true;
        material.opacity = 1;
        hullMaterials.push(material);
      }
    });
    return { model: clone, materials: hullMaterials };
  }, [gltf.scene]);
  const groupRef = useRef<Group>(null);
  const attitudeRef = useRef<Group>(null);
  const elapsed = useRef(0);
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);
  const noseAxis = useMemo(() => new Vector3(), []);
  const noseQuat = useMemo(() => new Quaternion(), []);
  const pitch = useRef(0);
  const bank = useRef(0);
  const yaw = useRef(0);
  const travel = useRef(new Vector3());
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
        accelerate(true);
      } else {
        accelerate(false);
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

    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('keyup', handleKeyUp, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('keyup', handleKeyUp, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      releaseControls();
    };
  }, []);

  useFrame(({ camera, size, clock }, delta) => {
    if (!groupRef.current) {
      return;
    }

    const appearing = elapsed.current < spaceShipAppear.duration;

    if (appearing) {
      elapsed.current = Math.min(elapsed.current + delta, spaceShipAppear.duration);
    }

    const appear = elapsed.current / spaceShipAppear.duration;
    const eased = 1 - (1 - appear) ** 3;
    const { phase: flightPhase } = flight.current;
    const phase = parallaxEnabled ? flightPhase : 0.35;
    const sway = Math.sin(clock.elapsedTime * 1.6) * 0.02;
    const attitude = shiftHeld.current;
    const steerX = attitude ? Number(hullHeld.current.right) - Number(hullHeld.current.left) : 0;
    const steerY = attitude ? Number(hullHeld.current.up) - Number(hullHeld.current.down) : 0;
    const turn = attitude ? 0 : Number(hullHeld.current.right) - Number(hullHeld.current.left);
    const step = Math.min(delta, 0.1);
    const pitchBlend = 1 - Math.exp(-spaceShipTransform.pitchResponse * step);
    const bankBlend = 1 - Math.exp(-spaceShipTransform.bankResponse * step);
    const visible = passVisibility(phase) * eased;

    if (steerY !== 0) {
      pitch.current += (steerY - pitch.current) * pitchBlend;
    }
    if (steerX !== 0) {
      bank.current += (steerX - bank.current) * bankBlend;
    }
    yaw.current += (turn - yaw.current) * bankBlend;

    const stationDistance = lerp(spaceShipView.distance, spaceShipControl.targetDistance, phase);

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      stationDistance,
      inView(spaceShipView.offsetX + spaceShipAppear.offsetX * (1 - eased)),
      inView(spaceShipView.offsetY + spaceShipAppear.offsetY * (1 - eased) + sway),
      { forward, right, up },
    );

    groupRef.current.rotation.set(
      spaceShipTransform.rotation[0],
      spaceShipTransform.rotation[1],
      spaceShipTransform.rotation[2],
    );
    attitudeRef.current?.rotation.set(
      -bank.current * spaceShipTransform.bank,
      -yaw.current * spaceShipTransform.yaw,
      -pitch.current * spaceShipTransform.pitch,
    );
    attitudeRef.current?.updateWorldMatrix(true, false);
    const nose = noseAxis.set(-1, 0, 0);
    if (attitudeRef.current) {
      nose.applyQuaternion(attitudeRef.current.getWorldQuaternion(noseQuat));
    }
    setFlightHeading(nose.x, nose.y, nose.z);

    const speed = forwardVelocity();
    if (speed > 0) {
      travel.current.addScaledVector(nose, speed * shipMotion.moveRate * step);
    }
    groupRef.current.position.add(travel.current);
    const flightDistance = Math.max(groupRef.current.position.distanceTo(camera.position), 0.001);
    groupRef.current.scale.setScalar(
      (spaceShipTransform.scale * eased * flightDistance) / Math.max(stationDistance, 0.001),
    );

    for (const material of materials) {
      material.opacity = visible;
    }
  });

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
