import { planetLook, planetOrbit, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSample, PlanetSpec } from '@/modules/RandomPlanet/types';
import { clamp01, lerp, smoothStep } from '@/shared/utils/math';

/**
 * Approach: a speck appears far away at its place and grows in slowly, so the ship can turn.
 * After the ship reaches it, the planet drifts a little farther and fades out.
 * Сближение: далеко на своём месте появляется точка и медленно подрастает, чтобы корабль успел отвернуть.
 * Когда корабль её достигает, планета чуть отходит назад и плавно гаснет.
 */
export function samplePlanetApproach(progress: number, spec: PlanetSpec): PlanetSample {
  const span = planetView.lead + planetView.trail;
  const t = clamp01((progress - (spec.meetAt - planetView.lead)) / span);
  const meetT = planetView.lead / span;
  const reached = t >= meetT;
  const shown = Math.min(t, meetT);
  const grown = smoothStep(meetT <= 0 ? 1 : clamp01(shown / meetT));
  const leave = clamp01((t - meetT) / Math.max(1 - meetT, 0.0001));
  const fadeIn = smoothStep(Math.min(1, shown / planetLook.fadeIn));
  const drift = smoothStep(leave);
  const fadeOut = 1 - smoothStep(clamp01((leave - 0.2) / 0.8));
  const opacity = fadeIn * (reached ? fadeOut : 1);
  // `arrive` is a share of the closing stretch to the meeting, not of the whole flyby.
  // `arrive` — доля участка сближения до встречи, а не всего пролёта.
  const orbitSpan = meetT * planetLook.arrive;
  const orbitIn = smoothStep(orbitSpan <= 0 ? 1 : clamp01(shown / orbitSpan));
  const place = planetOnEllipse(spec, shown, orbitIn);

  return {
    distance: reached
      ? lerp(planetView.nearDistance, planetView.departDistance, drift)
      : lerp(planetView.distance, planetView.nearDistance, grown),
    inFrame: opacity > 0.01,
    offsetX: place.x,
    offsetY: place.y,
    opacity,
    scale: lerp(spec.scale * planetLook.farScale, spec.scale, grown),
  };
}

/**
 * Point on this planet's ellipse at flyby progress `t` (0…1).
 * `amplitude` is 0 at the planet's place and 1 on the full ellipse.
 * Точка эллипса этой планеты на прогрессе пролёта `t` (0…1).
 * `amplitude` 0 — место планеты, 1 — полный эллипс.
 */
function planetOnEllipse(spec: PlanetSpec, t: number, amplitude: number) {
  const radiusX = spec.orbitDiameter / 2;
  const radiusY = radiusX * spec.orbitFlatten;
  const angle = spec.orbit + t * spec.slide * planetOrbit.turns * Math.PI * 2;

  return {
    x: spec.offsetX + Math.cos(angle) * radiusX * amplitude,
    y: spec.offsetY + Math.sin(angle) * radiusY * amplitude,
  };
}
