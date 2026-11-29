import {
  spaceShipControl,
  spaceShipView,
} from '@/components/SpaceShip/constants';
import type { FlybyAim, FlybySample } from '@/components/SpaceShip/types';
import { clamp01, lerp, smoothStep, smoothStepSlope } from '@/utils/math';

type Segment = {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  start: number;
  end: number;
};

function sampleSegment(encounter: number, segment: Segment) {
  const span = segment.end - segment.start;
  const local = clamp01((encounter - segment.start) / span);
  const progress = smoothStep(local);
  const easing = smoothStepSlope(local) / span;

  return {
    x: lerp(segment.fromX, segment.toX, progress),
    y: lerp(segment.fromY, segment.toY, progress),
    courseX: (segment.toX - segment.fromX) * easing,
    courseY: (segment.toY - segment.fromY) * easing,
  };
}

/**
 * On reaching the sun: through (aim 0) or past (steered aim), then forward.
 * The sun is left behind on its own.
 * По достижении солнца: сквозь (прицел 0) или мимо (руль), затем вперёд.
 * Солнце остаётся позади само.
 */
export function sampleFlyby(encounter: number, aim: FlybyAim = {}): FlybySample {
  const aimX = (aim.x ?? 0) * spaceShipControl.aimSpread;
  const aimY = (aim.y ?? 0) * spaceShipControl.aimSpread;
  const passX = spaceShipControl.passX + aimX;
  const passY = spaceShipControl.passY + aimY;
  const exitX = spaceShipControl.exitX + aimX;
  const exitY = spaceShipControl.exitY + aimY;

  const approach: Segment = {
    fromX: spaceShipView.offsetX,
    fromY: spaceShipView.offsetY,
    toX: passX,
    toY: passY,
    start: 0,
    end: spaceShipControl.passAt,
  };
  const crossing: Segment = {
    fromX: passX,
    fromY: passY,
    toX: exitX,
    toY: exitY,
    start: spaceShipControl.passAt,
    end: spaceShipControl.exitAt,
  };
  const forward: Segment = {
    fromX: exitX,
    fromY: exitY,
    toX: spaceShipControl.cruiseX + aimX * 0.25,
    toY: spaceShipControl.cruiseY + aimY * 0.25,
    start: spaceShipControl.exitAt,
    end: 1,
  };

  const segment =
    encounter < spaceShipControl.passAt
      ? approach
      : encounter < spaceShipControl.exitAt
        ? crossing
        : forward;
  const sample = sampleSegment(encounter, segment);
  const eased = smoothStep(encounter);

  return {
    progress: eased,
    bank: Math.sin(Math.PI * eased) * spaceShipControl.flybyBank,
    x: sample.x,
    y: sample.y,
    courseX: sample.courseX,
    courseY: sample.courseY,
  };
}

/**
 * Hull opacity over one flight cycle: fades in at the start and fades out at the end.
 * Прозрачность корпуса за цикл полёта: плавно появляется в начале и исчезает в конце.
 */
export function phaseVisibility(phase: number) {
  const edge = 0.07;
  const fade = Math.min(1, phase / edge, (1 - phase) / edge);
  return smoothStep(fade);
}
