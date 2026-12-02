import { describe, expect, it } from 'vitest';
import { planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetOverlapView, PlanetSample } from '@/modules/RandomPlanet/types';
import { planetOverlapsShip } from '@/modules/RandomPlanet/utils/overlap';

const view: PlanetOverlapView = {
  aspect: 16 / 9,
  fov: 55,
  shipOffsetX: 0,
  shipOffsetY: -0.32,
};

function planet(patch: Partial<PlanetSample>): PlanetSample {
  return {
    distance: planetView.nearDistance,
    inFrame: true,
    offsetX: 0,
    offsetY: -0.32,
    opacity: 1,
    scale: 8,
    ...patch,
  };
}

describe('planetOverlapsShip', () => {
  it('hits when the disk covers the ship', () => {
    expect(planetOverlapsShip(planet({}), view)).toBe(true);
  });

  it('misses a planet parked in the corner', () => {
    expect(planetOverlapsShip(planet({ offsetX: 0.9, offsetY: 0.8 }), view)).toBe(false);
  });

  it('misses a disk that is still far away', () => {
    expect(
      planetOverlapsShip(planet({ distance: planetView.nearDistance * 4 }), view),
    ).toBe(false);
  });

  it('misses a planet that has already left the frame', () => {
    expect(planetOverlapsShip(planet({ inFrame: false }), view)).toBe(false);
  });
});
