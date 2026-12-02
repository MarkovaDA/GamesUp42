import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Quaternion, type Mesh, type PerspectiveCamera, type ShaderMaterial } from 'three';
import { cameraView } from '@/modules/Scene';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { spaceShipView } from '@/modules/SpaceShip/constants';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';
import { sampleHullBurn } from '@/modules/SpaceShip/utils';
import { planetLook, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSpec } from '@/modules/RandomPlanet/types';
import {
  planetForSlot,
  planetOverlapsShip,
  planetScheduleOrigin,
  samplePlanetApproach,
} from '@/modules/RandomPlanet/utils';
import { clamp01 } from '@/shared/utils/math';

/**
 * Places one planet slot from the flight progress.
 * Empty slots hide until the next planet enters the frame.
 * Ставит один слот планеты по пройденному пути.
 * Пустой слот скрыт, пока следующая планета не войдёт в кадр.
 */
export function usePlanetMotion(slot: number) {
  const flightMotion = useFlightMotion();
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const glowRef = useRef<Mesh>(null);
  const glowMaterialRef = useRef<ShaderMaterial>(null);
  const ringRef = useRef<Mesh>(null);
  const ringMaterialRef = useRef<ShaderMaterial>(null);
  const glowFacing = useRef(new Quaternion());
  const retreatRef = useRef<{ spec: PlanetSpec; startedAt: number } | null>(null);
  const finishedRetreat = useRef<number | null>(null);
  const struckPlanet = useRef<number | null>(null);
  const ringLeaving = useRef<PlanetSpec | null>(null);
  const wasBurning = useRef(false);
  const origin = planetScheduleOrigin(
    flightMotionConfig.flightCycle * flightMotionConfig.startPhase,
    flightMotionConfig.approachDistance,
  );

  useFrame(({ camera, size, clock }) => {
    const mesh = meshRef.current;

    if (!mesh) {
      return;
    }

    const slotted = planetForSlot(slot, flightMotion.progress, origin);
    const now = clock.elapsedTime;
    const retreat = retreatRef.current;

    if (retreat && now - retreat.startedAt >= planetLook.retreatDuration) {
      finishedRetreat.current = retreat.spec.index;
      retreatRef.current = null;
    }

    if (
      slotted &&
      flightMotion.progress >= slotted.meetAt &&
      retreatRef.current?.spec.index !== slotted.index &&
      finishedRetreat.current !== slotted.index
    ) {
      retreatRef.current = { spec: slotted, startedAt: now };
    }

    const ringStays =
      flightMotion.burning &&
      ringLeaving.current?.index === slotted?.index &&
      (ringLeaving.current?.ringOuter ?? 0) > 0;

    if (
      slotted &&
      finishedRetreat.current === slotted.index &&
      retreatRef.current?.spec.index !== slotted.index &&
      !ringStays
    ) {
      mesh.visible = false;
      return;
    }

    if (wasBurning.current && !flightMotion.burning) {
      ringLeaving.current = null;
    }
    wasBurning.current = flightMotion.burning;

    const spec =
      retreatRef.current?.spec ??
      slotted ??
      (flightMotion.burning ? ringLeaving.current : null);

    if (!spec) {
      mesh.visible = false;
      return;
    }

    const retreatAmount =
      retreatRef.current?.spec.index === spec.index
        ? clamp01((now - retreatRef.current.startedAt) / planetLook.retreatDuration)
        : null;
    const planet = samplePlanetApproach(
      retreatAmount === null ? flightMotion.progress : spec.meetAt + retreatAmount * planetView.trail,
      spec,
    );
    const hull = sampleHullBurn(flightMotion.burning ? flightMotion.burn : null).hull;
    const ringWithShip =
      ringLeaving.current?.index === spec.index && spec.ringOuter > 0 && flightMotion.burning;

    mesh.visible = planet.inFrame || ringWithShip;
    cameraView.place(
      mesh.position,
      camera,
      size,
      planet.distance,
      planet.offsetX,
      planet.offsetY,
    );
    mesh.scale.setScalar(planet.scale);
    mesh.rotation.y = clock.elapsedTime * spec.spin;

    const perspective = camera as PerspectiveCamera;
    const struck = planetOverlapsShip(planet, {
      aspect: size.width / Math.max(size.height, 1),
      fov: perspective.fov,
      shipOffsetX: spaceShipView.offsetX,
      shipOffsetY: spaceShipView.offsetY,
    });

    if (struck) {
      struckPlanet.current = spec.index;
      if (spec.ringOuter > 0) {
        ringLeaving.current = spec;
      }
      flightMotion.coverHull();
    }

    const material = materialRef.current;

    if (!material) {
      return;
    }

    const showGlow = struckPlanet.current !== spec.index && planet.inFrame;

    material.depthWrite = planet.opacity > 0.95;
    material.uniforms.uBands.value = spec.bands;
    material.uniforms.uHue.value = spec.hue;
    material.uniforms.uOpacity.value = planet.opacity;
    material.uniforms.uSeed.value = spec.seed;
    material.uniforms.uTime.value = clock.elapsedTime;

    const glow = glowRef.current;
    const glowMaterial = glowMaterialRef.current;

    if (glow) {
      glow.visible = showGlow;
      glowFacing.current.copy(mesh.quaternion).invert().multiply(camera.quaternion);
      glow.quaternion.copy(glowFacing.current);
    }

    if (glowMaterial) {
      glowMaterial.uniforms.uHue.value = spec.hue;
      glowMaterial.uniforms.uOpacity.value = showGlow ? planet.opacity : 0;
      glowMaterial.uniforms.uTime.value = clock.elapsedTime;
    }

    const ring = ringRef.current;
    const ringMaterial = ringMaterialRef.current;
    const ringOpacity = ringWithShip ? hull : planet.opacity;
    const showRing = spec.ringOuter > 0 && ringOpacity > 0.01 && (planet.inFrame || ringWithShip);

    if (ring) {
      ring.visible = showRing;
      ring.rotation.x = spec.ringTilt;
    }

    if (ringMaterial) {
      ringMaterial.uniforms.uHue.value = spec.hue;
      ringMaterial.uniforms.uOpacity.value = showRing ? ringOpacity : 0;
      ringMaterial.uniforms.uOuter.value = spec.ringOuter;
      ringMaterial.uniforms.uSeed.value = spec.seed;
    }
  });

  return { glowMaterialRef, glowRef, materialRef, meshRef, ringMaterialRef, ringRef };
}
