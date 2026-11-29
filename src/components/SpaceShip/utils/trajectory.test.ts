import { describe, expect, it } from 'vitest';
import { spaceShipControl, spaceShipView } from '@/components/SpaceShip/constants';
import { phaseVisibility, sampleFlyby } from '@/components/SpaceShip/utils';

describe('sampleFlyby', () => {
  it('starts at the ship station and ends at the leave point', () => {
    const start = sampleFlyby(0);
    expect(start.x).toBeCloseTo(spaceShipView.offsetX);
    expect(start.y).toBeCloseTo(spaceShipView.offsetY);
    expect(start.bank).toBeCloseTo(0);

    const end = sampleFlyby(1);
    expect(end.x).toBeCloseTo(spaceShipControl.leaveX);
    expect(end.y).toBeCloseTo(spaceShipControl.leaveY);
    expect(end.bank).toBeCloseTo(0);
  });

  it('banks the most halfway through', () => {
    expect(sampleFlyby(0.5).bank).toBeCloseTo(spaceShipControl.flybyBank);
  });

  it('has no course at the ends, so the nose settles back', () => {
    for (const encounter of [0, 1]) {
      const sample = sampleFlyby(encounter);
      expect(sample.courseX).toBeCloseTo(0);
      expect(sample.courseY).toBeCloseTo(0);
    }
  });

  it('reports the course as the rate of change of the position', () => {
    const encounter = 0.35;
    const epsilon = 1e-5;
    const ahead = sampleFlyby(encounter + epsilon);
    const behind = sampleFlyby(encounter - epsilon);
    const sample = sampleFlyby(encounter);
    expect(sample.courseX).toBeCloseTo((ahead.x - behind.x) / (2 * epsilon), 4);
    expect(sample.courseY).toBeCloseTo((ahead.y - behind.y) / (2 * epsilon), 4);
  });
});

describe('phaseVisibility', () => {
  it('is hidden at the cycle edges and fully visible in the middle', () => {
    expect(phaseVisibility(0)).toBe(0);
    expect(phaseVisibility(1)).toBe(0);
    expect(phaseVisibility(0.5)).toBe(1);
  });
});
