import { flightMotionConfig } from '@/components/SpaceShip/config';
import type { SunPassage } from '@/components/SpaceShip/types';
import { sunApproach, sunView } from '@/components/SunPlanet/constants';
import type { SunApproachSample } from '@/components/SunPlanet/types';
import { clamp01, lerp, smoothStep } from '@/utils/math';

/**
 * Approach: come closer and grow.
 * Through: short flare as the ship enters, then the sun disappears.
 * Past: sun slides aside past the ship and falls behind.
 * Сближение: подходит ближе и растёт.
 * Сквозь: короткая вспышка при входе корабля, затем солнце исчезает.
 * Мимо: солнце пролетает сбоку мимо корабля и уходит назад.
 */
export function sampleSunApproach(
  encounter: number,
  passage: SunPassage = 'approach',
  pastSide = 0,
): SunApproachSample {
  const meetAt = flightMotionConfig.passAt;
  const grown = clamp01(encounter / meetAt);

  if (encounter <= meetAt) {
    return {
      distance: lerp(sunView.distance, sunView.nearDistance, grown),
      grown,
      inFrame: true,
      intensity: 1 + grown * sunApproach.glow,
      offsetX: sunView.offsetX,
      offsetY: sunView.offsetY,
      opacity: 1,
      scale: lerp(1, sunApproach.maxScale, grown),
    };
  }

  const leave = clamp01((encounter - meetAt) / Math.max(1 - meetAt, 0.0001));

  if (passage === 'through') {
    const flareEnd = sunApproach.flareSpan;
    const vanishEnd = flareEnd + sunApproach.vanishSpan;

    if (leave <= flareEnd) {
      const flare = leave / flareEnd;
      return {
        distance: sunView.nearDistance,
        grown: 1,
        inFrame: true,
        intensity: 1 + sunApproach.glow * (1.3 + flare),
        offsetX: sunView.offsetX,
        offsetY: sunView.offsetY,
        opacity: 1,
        scale: lerp(sunApproach.maxScale, sunApproach.flareScale, flare),
      };
    }

    if (leave < vanishEnd) {
      const vanish = (leave - flareEnd) / Math.max(sunApproach.vanishSpan, 0.0001);
      return {
        distance: sunView.nearDistance,
        grown: 1 - vanish,
        inFrame: true,
        intensity: lerp(1 + sunApproach.glow * 2.3, 0.2, vanish),
        offsetX: sunView.offsetX,
        offsetY: sunView.offsetY,
        opacity: lerp(1, 0, vanish),
        scale: lerp(sunApproach.flareScale, sunApproach.maxScale, vanish),
      };
    }

    return {
      distance: sunView.nearDistance,
      grown: 0,
      inFrame: false,
      intensity: 0,
      offsetX: sunView.offsetX,
      offsetY: sunView.offsetY,
      opacity: 0,
      scale: 1,
    };
  }

  if (passage === 'past') {
    const slide = pastSide === 0 ? -1 : pastSide;
    // Strong shove past: sun drops behind quickly, mild side drift.
    // Сильный пролёт мимо: солнце быстро уходит назад, в сторону — слегка.
    const sweep = leave * leave;
    const recede = smoothStep(
      Math.min(1, leave / Math.max(sunApproach.pastRecede, 0.0001)),
    );
    return {
      distance: lerp(sunView.nearDistance, sunView.behindDistance, recede),
      grown: 1 - recede,
      inFrame: true,
      intensity: lerp(1 + sunApproach.glow, 0.95, recede),
      offsetX: sunView.offsetX + slide * sunApproach.pastSlide * sweep,
      offsetY: sunView.offsetY + sweep * 0.08,
      opacity: lerp(1, 0.5, recede),
      scale: lerp(sunApproach.maxScale, 0.85, recede),
    };
  }

  return {
    distance: sunView.nearDistance,
    grown: 1,
    inFrame: true,
    intensity: 1 + sunApproach.glow,
    offsetX: sunView.offsetX,
    offsetY: sunView.offsetY,
    opacity: 1,
    scale: sunApproach.maxScale,
  };
}
