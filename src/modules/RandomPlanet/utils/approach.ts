import { planetLook, planetOrbit, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSample, PlanetSpec } from '@/modules/RandomPlanet/types';
import { clamp01, lerp, smoothStep } from '@/shared/utils/math';

/**
 * Approach: the ellipse center comes closer and grows, then falls behind.
 * The planet walks its own ellipse once during the pass. The diameter is that planet's.
 * Сближение: центр эллипса подходит ближе и растёт, затем уходит назад.
 * За пролёт планета один раз проходит свой эллипс. Диаметр принадлежит этой планете.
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
  const place = planetOnEllipse(spec, t);

  if (closing) {
    return {
      distance: lerp(planetView.distance, planetView.nearDistance, grown),
      inFrame: opacity > 0.01,
      offsetX: place.x,
      offsetY: place.y,
      opacity,
      scale: lerp(spec.scale * planetLook.farScale, spec.scale, grown),
    };
  }

  return {
    distance: lerp(planetView.nearDistance, planetView.behindDistance, recede),
    inFrame: opacity > 0.01,
    offsetX: place.x,
    offsetY: place.y,
    opacity,
    scale: lerp(spec.scale, spec.scale * planetLook.behindScale, recede),
  };
}

/**
 * Point on this planet's ellipse at flyby progress `t` (0…1). The frame place is the center.
 * Точка эллипса этой планеты на прогрессе пролёта `t` (0…1). Место в кадре — центр.
 */
function planetOnEllipse(spec: PlanetSpec, t: number) {
  const radiusX = spec.orbitDiameter / 2;
  const radiusY = radiusX * spec.orbitFlatten;
  const angle = spec.orbit + t * spec.slide * planetOrbit.turns * Math.PI * 2;

  return {
    x: spec.offsetX + Math.cos(angle) * radiusX,
    y: spec.offsetY + Math.sin(angle) * radiusY,
  };
}
