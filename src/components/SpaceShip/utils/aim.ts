import { flightMotionConfig } from '@/components/SpaceShip/config';
import { spaceShipControl } from '@/components/SpaceShip/constants';
import type {
  AimPoint,
  SunAim,
  SunMeetingDecision,
  SunPassage,
} from '@/components/SpaceShip/types';
import { sunHit } from '@/components/SunPlanet/constants';

/**
 * Aim offsets from the sun center. Zero aim is a through; side aim is a past.
 * Does not move the hull — screen station stays fixed.
 * Смещения прицела от центра солнца. Ноль — сквозь; в сторону — мимо.
 * Корпус не двигает — экранная станция фиксирована.
 */
export function sampleAimPoint(aim: Partial<SunAim> = {}): AimPoint {
  return {
    x: spaceShipControl.aimSpreadX * (aim.x ?? 0),
    y: spaceShipControl.aimSpreadY * (aim.y ?? 0),
  };
}

/**
 * Whether the aim offset overlaps the sun hit radius.
 * Попадает ли смещение прицела в радиус попадания солнца.
 */
export function aimIntersectsSun(aimX: number, aimY: number) {
  return aimX * aimX + aimY * aimY <= sunHit.radius * sunHit.radius;
}

/**
 * At the meeting moment, decide through vs past from aim vs sun.
 * Returns `null` before the meeting or if passage is already locked.
 * В момент встречи решает сквозь / мимо по прицелу и солнцу.
 * До встречи или после фиксации passage возвращает `null`.
 */
export function evaluateSunMeeting(
  encounter: number,
  passage: SunPassage,
  aim: SunAim,
): SunMeetingDecision | null {
  if (passage !== 'approach' || encounter < flightMotionConfig.passAt) {
    return null;
  }

  const point = sampleAimPoint(aim);
  return {
    hits: aimIntersectsSun(point.x, point.y),
    missSide: Math.sign(point.x),
  };
}
