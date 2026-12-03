import { describe, expect, it } from 'vitest';
import { blackHoleLook, blackHolePull, blackHoleView } from '@/modules/BlackHole/constants';
import {
  blackHoleDiskRadius,
  blackHoleEncounter,
  blackHoleReachesStation,
  noseTouchesDisk,
  sampleShipPull,
  sampleShipSwallow,
} from '@/modules/BlackHole/utils/pull';
import { spaceShipView } from '@/modules/SpaceShip/constants';

const station = {
  x: spaceShipView.offsetX,
  y: spaceShipView.offsetY,
};
const hole = {
  x: blackHoleView.offsetX,
  y: blackHoleView.offsetY,
  distance: 52,
};
const shipDistance = spaceShipView.distance;
const fov = 55;

describe('blackHoleEncounter', () => {
  it('stays at 0 until the hole enters and saturates at the near point', () => {
    expect(blackHoleEncounter(0)).toBe(0);
    expect(blackHoleEncounter(blackHoleView.enterAt)).toBe(0);
    expect(blackHoleEncounter(blackHoleView.enterAt + blackHoleView.span)).toBeCloseTo(1);
  });
});

describe('blackHoleReachesStation', () => {
  it('includes the parked ship and ignores a station outside the well', () => {
    expect(blackHoleReachesStation(station.x, station.y, hole.x, hole.y)).toBe(true);
    expect(blackHoleReachesStation(1, -1, hole.x, hole.y)).toBe(false);
  });
});

describe('noseTouchesDisk', () => {
  it('is true on the rim and false outside it', () => {
    const radius = blackHoleDiskRadius(blackHoleLook.baseScale, hole.distance, fov);

    expect(radius).toBeGreaterThan(0);
    expect(blackHoleDiskRadius(blackHoleLook.baseScale * 2, hole.distance, fov)).toBeGreaterThan(
      radius,
    );
    const aspect = 16 / 9;

    expect(noseTouchesDisk(hole.x, hole.y + radius, hole.x, hole.y, radius, aspect)).toBe(true);
    expect(noseTouchesDisk(hole.x, hole.y + radius + 0.02, hole.x, hole.y, radius, aspect)).toBe(
      false,
    );
    expect(noseTouchesDisk(hole.x + radius, hole.y, hole.x, hole.y, radius, aspect)).toBe(false);
  });
});

describe('sampleShipPull', () => {
  it('stays on the station until the hole is close', () => {
    const pose = sampleShipPull(
      blackHolePull.pullFrom,
      station.x,
      station.y,
      hole.x,
      hole.y,
      shipDistance,
    );

    expect(pose.offsetX).toBeCloseTo(station.x);
    expect(pose.offsetY).toBeCloseTo(station.y);
    expect(pose.scale).toBeCloseTo(1);
    expect(pose.hull).toBeCloseTo(1);
  });

  it('reaches the hole without shrinking the hull', () => {
    const pose = sampleShipPull(1, station.x, station.y, hole.x, hole.y, shipDistance);

    expect(pose.offsetX).toBeCloseTo(hole.x);
    expect(pose.offsetY).toBeCloseTo(hole.y);
    expect(pose.scale).toBeCloseTo(1);
    expect(pose.hull).toBeCloseTo(1);
  });
});

describe('sampleShipSwallow', () => {
  it('starts at the touch and ends inside the hole', () => {
    const start = sampleShipSwallow(0, -0.1, -0.05, shipDistance, hole.x, hole.y, hole.distance);

    expect(start.offsetX).toBeCloseTo(-0.1);
    expect(start.offsetY).toBeCloseTo(-0.05);
    expect(start.scale).toBeCloseTo(1);
    expect(start.hull).toBeCloseTo(1);
    expect(start.stretch).toBeCloseTo(0);

    const end = sampleShipSwallow(1, -0.1, -0.05, shipDistance, hole.x, hole.y, hole.distance);

    expect(end.offsetX).toBeCloseTo(hole.x);
    expect(end.offsetY).toBeCloseTo(hole.y);
    expect(end.distance).toBeCloseTo(hole.distance * blackHolePull.depth);
    expect(end.scale).toBeLessThan(0.2);
    expect(end.hull).toBeCloseTo(0);
  });

  it('arcs off the straight line while it is being swallowed', () => {
    const from = { x: -0.1, y: -0.05 };
    const mid = sampleShipSwallow(0.5, from.x, from.y, shipDistance, hole.x, hole.y, hole.distance);
    const span = Math.hypot(hole.x - from.x, hole.y - from.y);
    const alongX = (hole.x - from.x) / span;
    const alongY = (hole.y - from.y) / span;
    const travel = Math.hypot(mid.offsetX - from.x, mid.offsetY - from.y);
    const along = (mid.offsetX - from.x) * alongX + (mid.offsetY - from.y) * alongY;
    const side = Math.sqrt(Math.max(0, travel * travel - along * along));

    expect(side).toBeGreaterThan(blackHolePull.orbit * 0.5);
  });
});
