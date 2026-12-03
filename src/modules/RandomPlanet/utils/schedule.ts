import { planetLook, planetOrbit, planetRing, planetSchedule, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSpec } from '@/modules/RandomPlanet/types';
import { lerp } from '@/shared/utils/math';

/**
 * Progress where the sun pass ends and the planet schedule begins.
 * Same start the flight uses: `flightCycle * startPhase`.
 * Путь, на котором заканчивается пролёт солнца и начинается ряд планет.
 * Тот же старт, что у полёта: `flightCycle * startPhase`.
 */
export function planetScheduleOrigin(startProgress: number, approachDistance: number) {
  return startProgress + approachDistance;
}

/**
 * Stable 0..1 value for planet `index` and `channel`. The same pair always returns the same value.
 * Устойчивое значение 0..1 для планеты `index` и канала `channel`. Одна и та же пара всегда даёт одно значение.
 */
function hashUnit(index: number, channel: number) {
  let hash = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(channel + 1, 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 15), 0x27d4eb2d);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967296;
}

/**
 * Planet `index` along the flight. Appearance is fixed for that index.
 * Планета `index` по пути полёта. Внешний вид для этого индекса фиксирован.
 */
export function planetSpec(index: number, origin: number): PlanetSpec {
  const offsetX = lerp(-planetLook.offsetX, planetLook.offsetX, hashUnit(index, 1));

  return {
    bands:
      planetLook.minBands +
      Math.floor(hashUnit(index, 3) * (planetLook.maxBands - planetLook.minBands + 1)),
    hue: lerp(planetLook.minHue, planetLook.maxHue, hashUnit(index, 4)),
    index,
    meetAt: origin + planetSchedule.firstGap + index * planetSchedule.spacing,
    offsetX,
    offsetY: lerp(-planetLook.offsetY, planetLook.offsetY, hashUnit(index, 2)),
    orbit: hashUnit(index, 8) * Math.PI * 2,
    orbitDiameter: lerp(planetOrbit.minDiameter, planetOrbit.maxDiameter, hashUnit(index, 9)),
    orbitFlatten: lerp(planetOrbit.minFlatten, planetOrbit.maxFlatten, hashUnit(index, 10)),
    ringOuter:
      hashUnit(index, 16) < planetRing.chance
        ? lerp(planetRing.minOuter, planetRing.maxOuter, hashUnit(index, 12))
        : 0,
    ringTilt: lerp(planetRing.minTilt, planetRing.maxTilt, hashUnit(index, 13)),
    scale: planetLook.baseScale * lerp(planetLook.minScale, planetLook.maxScale, hashUnit(index, 5)),
    seed: hashUnit(index, 6),
    slide: offsetX < 0 ? -1 : 1,
    spin:
      (hashUnit(index, 7) < 0.5 ? -1 : 1) *
      lerp(planetLook.minSpin, planetLook.maxSpin, hashUnit(index, 14)),
  };
}

/**
 * Planet drawn in `slot` at `progress`, or `null` when that slot is empty.
 * Slot 0 is the earliest planet still in frame.
 * Планета в слоте `slot` на пути `progress`, или `null`, если слот пуст.
 * Слот 0 — самая ранняя планета, которая ещё в кадре.
 */
export function planetForSlot(slot: number, progress: number, origin: number): PlanetSpec | null {
  const firstMeet = origin + planetSchedule.firstGap;
  const startIndex = Math.ceil(
    (progress - planetView.trail - firstMeet) / planetSchedule.spacing,
  );
  const spec = planetSpec(Math.max(0, startIndex) + slot, origin);
  const from = spec.meetAt - planetView.lead;
  const to = spec.meetAt + planetView.trail;

  if (progress < from || progress > to) {
    return null;
  }

  return spec;
}
