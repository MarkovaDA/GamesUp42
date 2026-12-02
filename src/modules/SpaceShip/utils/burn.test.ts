import { describe, expect, it } from 'vitest';
import { sampleHullBurn } from '@/modules/SpaceShip/utils/burn';

describe('sampleHullBurn', () => {
  it('leaves the hull intact before a sun hit', () => {
    expect(sampleHullBurn(null)).toEqual({ heat: 0, hull: 1, flame: 0 });
  });

  it('flashes hot as soon as the ship hits', () => {
    const impact = sampleHullBurn(0);
    expect(impact.heat).toBeGreaterThan(0.4);
    expect(impact.flame).toBeGreaterThan(0.5);
    expect(impact.hull).toBeCloseTo(1);
  });

  it('chars the hull while the fire is still strong', () => {
    const mid = sampleHullBurn(0.4);
    expect(mid.heat).toBeGreaterThan(0.8);
    expect(mid.flame).toBeGreaterThan(0.8);
    expect(mid.hull).toBeLessThan(0.5);
  });

  it('is gone once the burn finishes', () => {
    expect(sampleHullBurn(1)).toEqual({ heat: 0, hull: 0, flame: 0 });
  });
});
