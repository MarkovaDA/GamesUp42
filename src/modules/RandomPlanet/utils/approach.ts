import { planetLook, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSample, PlanetSpec } from '@/modules/RandomPlanet/types';
import { clamp01, lerp, smoothStep } from '@/shared/utils/math';

/**
 * Approach: the planet comes closer and grows.
 * Past the near point: it slides aside and falls behind.
 * Сближение: планета подходит ближе и растёт.
 * После ближайшей точки: уходит в сторону и остаётся сзади.
 */
export function samplePlanetApproach(progress: number, spec: PlanetSpec): PlanetSample {
  const span = planetView.lead + planetView.trail;
  const t = clamp01((progress - (spec.meetAt - planetView.lead)) / span);
  const meetT = planetView.lead / span;
  const closing = t <= meetT;
  const grown = smoothStep(meetT <= 0 ? 1 : clamp01(t / meetT));
  const leave = clamp01((t - meetT) / Math.max(1 - meetT, 0.0001));
  const recede = smoothStep(leave);
  const fadeIn = smoothStep(Math.min(1, t / planetLook.fadeIn));
  const fadeOut =
    1 - smoothStep(Math.max(0, (t - (1 - planetLook.fadeOut)) / planetLook.fadeOut));
  const opacity = fadeIn * fadeOut;

  if (closing) {
    return {
      distance: lerp(planetView.distance, planetView.nearDistance, grown),
      inFrame: opacity > 0.01,
      offsetX: spec.offsetX,
      offsetY: spec.offsetY,
      opacity,
      scale: lerp(spec.scale * planetLook.farScale, spec.scale, grown),
    };
  }

  return {
    distance: lerp(planetView.nearDistance, planetView.behindDistance, recede),
    inFrame: opacity > 0.01,
    offsetX: spec.offsetX + spec.slide * planetLook.pastSlide * recede,
    offsetY: spec.offsetY + recede * spec.slide * 0.04,
    opacity,
    scale: lerp(spec.scale, spec.scale * planetLook.behindScale, recede),
  };
}
