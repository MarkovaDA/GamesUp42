import { describe, expect, it } from 'vitest';
import { spaceShipControl, spaceShipView } from '@/components/SpaceShip/constants';
import { phaseVisibility, sampleFlyby } from '@/components/SpaceShip/utils';

describe('sampleFlyby', () => {
  it('starts at the ship station', () => {
    const start = sampleFlyby(0);
    expect(start.x).toBeCloseTo(spaceShipView.offsetX);
    expect(start.y).toBeCloseTo(spaceShipView.offsetY);
  });

  it('flies through the sun disk when aim is zero', () => {
    const atSun = sampleFlyby(spaceShipControl.passAt);
    expect(atSun.x).toBeCloseTo(spaceShipControl.passX);
    expect(atSun.y).toBeCloseTo(spaceShipControl.passY);
  });

  it('flies past the sun when aim is offset', () => {
    const through = sampleFlyby(spaceShipControl.passAt, { x: 0, y: 0 });
    const past = sampleFlyby(spaceShipControl.passAt, { x: -1, y: 0 });
    expect(past.x).toBeLessThan(through.x);
  });

  it('keeps going forward after the sun instead of bouncing back to start', () => {
    const end = sampleFlyby(1);
    expect(end.x).toBeCloseTo(spaceShipControl.cruiseX);
    expect(end.y).toBeCloseTo(spaceShipControl.cruiseY);
    expect(end.x).not.toBeCloseTo(spaceShipView.offsetX);
  });
});

describe('phaseVisibility', () => {
  it('is hidden at the cycle edges and fully visible in the middle', () => {
    expect(phaseVisibility(0)).toBe(0);
    expect(phaseVisibility(1)).toBe(0);
    expect(phaseVisibility(0.5)).toBe(1);
  });
});
