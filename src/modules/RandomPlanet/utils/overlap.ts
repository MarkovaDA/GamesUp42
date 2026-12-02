import { planetHit, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetOverlapView, PlanetSample } from '@/modules/RandomPlanet/types';

/**
 * True when a close planet disk covers the ship's station.
 * Far disks do not count: the hull only burns on a real overlap.
 * Истина, когда близкий диск планеты накрывает станцию корабля.
 * Далёкие диски не считаются: корпус сгорает только при настоящем наложении.
 */
export function planetOverlapsShip(sample: PlanetSample, view: PlanetOverlapView) {
  if (!sample.inFrame || sample.distance > planetView.nearDistance * planetHit.nearSpan) {
    return false;
  }

  const halfHeight = Math.tan((view.fov * Math.PI) / 360) * sample.distance;
  const halfWidth = halfHeight * Math.max(view.aspect, 0.001);
  const dx = (sample.offsetX - view.shipOffsetX) * halfWidth;
  const dy = (sample.offsetY - view.shipOffsetY) * halfHeight;
  const reach = sample.scale + planetHit.shipRadius * halfHeight;

  return dx * dx + dy * dy < reach * reach;
}
