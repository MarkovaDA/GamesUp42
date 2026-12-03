import { blackHoleLook, blackHolePull, blackHoleView } from '@/modules/BlackHole/constants';
import type { ShipSwallowSample } from '@/modules/BlackHole/types';
import { clamp01, lerp, smoothStep } from '@/shared/utils/math';

/**
 * Maps seconds since this chance began onto the hole's approach 0…1.
 * Stays at 0 through the long wait, then reaches 1 at the near point.
 * Переводит секунды с начала шанса в сближение дыры 0…1.
 * Держится на 0 всё долгое ожидание и доходит до 1 в ближней точке.
 */
export function blackHoleEncounter(chanceTime: number) {
  return clamp01((chanceTime - blackHoleView.enterAt) / blackHoleView.span);
}

/**
 * True when the parked station sits inside the hole's screen well.
 * Истина, когда стоянка лежит внутри экранного колодца дыры.
 */
export function blackHoleReachesStation(
  stationX: number,
  stationY: number,
  holeX: number,
  holeY: number,
) {
  return Math.hypot(stationX - holeX, stationY - holeY) <= blackHolePull.softRadius;
}

/**
 * Screen radius, in half-heights, of the hole's mouth at this approach sample.
 * Экранный радиус зева в долях половины высоты для этого кадра сближения.
 */
export function blackHoleDiskRadius(scale: number, distance: number, fov: number) {
  const halfHeight = Math.tan((fov * Math.PI) / 360) * Math.max(distance, 0.001);
  const worldRadius = scale * blackHoleLook.portrait[0] * 0.5 * blackHoleLook.disk;

  return worldRadius / halfHeight;
}

/**
 * True when the nose tip meets the mouth. Offsets are −1…1; X is a half-width,
 * so `aspect` (width / height) makes the test a circle on screen.
 * Истина, когда кончик носа касается зева. Смещения −1…1; X — в долях половины ширины,
 * поэтому `aspect` (ширина / высота) делает проверку кругом на экране.
 */
export function noseTouchesDisk(
  noseX: number,
  noseY: number,
  holeX: number,
  holeY: number,
  diskRadius: number,
  aspect: number,
) {
  const dx = (noseX - holeX) * Math.max(aspect, 0.001);
  const dy = noseY - holeY;

  return Math.hypot(dx, dy) <= Math.max(diskRadius, 0) + 1e-5;
}

/**
 * Slides the station toward the hole as it arrives. The hull stays whole.
 * The swallow starts later, when the nose touches the mouth.
 * Сдвигает станцию к дыре по мере её подхода. Корпус остаётся целым.
 * Засасывание начнётся позже, когда нос коснётся зева.
 */
export function sampleShipPull(
  approach: number,
  stationX: number,
  stationY: number,
  holeX: number,
  holeY: number,
  shipDistance: number,
): ShipSwallowSample {
  const span = Math.max(1 - blackHolePull.pullFrom, 0.0001);
  const strength = smoothStep(clamp01((approach - blackHolePull.pullFrom) / span));

  return {
    distance: shipDistance,
    draw: strength,
    hull: 1,
    offsetX: lerp(stationX, holeX, strength),
    offsetY: lerp(stationY, holeY, strength),
    scale: 1,
    spin: strength * blackHolePull.pullSpin,
    stretch: 0,
  };
}

/**
 * Gulps the hull in after the nose has touched. `progress` 0 is that touch.
 * Засасывает корпус после касания носом. `progress` 0 — это касание.
 */
export function sampleShipSwallow(
  progress: number,
  fromX: number,
  fromY: number,
  fromDistance: number,
  holeX: number,
  holeY: number,
  holeDistance: number,
): ShipSwallowSample {
  const fall = smoothStep(clamp01(progress));
  const dx = holeX - fromX;
  const dy = holeY - fromY;
  const span = Math.hypot(dx, dy);
  const sideX = span > 0.0001 ? -dy / span : 0;
  const sideY = span > 0.0001 ? dx / span : 1;
  const orbit = Math.sin(fall * Math.PI) * blackHolePull.orbit;

  return {
    distance: lerp(fromDistance, holeDistance * blackHolePull.depth, fall),
    draw: fall,
    hull: 1 - smoothStep(clamp01((fall - 0.25) / 0.75)),
    offsetX: lerp(fromX, holeX, fall) + sideX * orbit,
    offsetY: lerp(fromY, holeY, fall) + sideY * orbit,
    scale: lerp(1, 0.18, fall),
    spin: fall * (blackHolePull.pullSpin + blackHolePull.spin),
    stretch: Math.sin(fall * Math.PI) * blackHolePull.stretch,
  };
}
