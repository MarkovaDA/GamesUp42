import { describe, expect, it } from 'vitest';
import { planetLook, planetSchedule, planetView } from '@/modules/RandomPlanet/constants';
import { planetForSlot, planetScheduleOrigin, planetSpec } from '@/modules/RandomPlanet/utils/schedule';

describe('planet schedule', () => {
  it('starts the row when the sun pass ends', () => {
    expect(planetScheduleOrigin(1.8, 0.9)).toBeCloseTo(2.7);
  });

  it('keeps the same planet for the same index', () => {
    expect(planetSpec(4, 2.7)).toEqual(planetSpec(4, 2.7));
  });

  it('gives later planets a different look and a later meeting', () => {
    const origin = 2.7;
    const first = planetSpec(0, origin);
    const next = planetSpec(1, origin);

    expect(next.meetAt - first.meetAt).toBeCloseTo(planetSchedule.spacing);
    expect(next.hue).not.toBeCloseTo(first.hue);
    expect(next.seed).not.toBeCloseTo(first.seed);
  });

  it('keeps the planet inside the frame offsets', () => {
    const spec = planetSpec(6, 0);

    expect(spec.offsetX).toBeGreaterThanOrEqual(-planetLook.offsetX);
    expect(spec.offsetX).toBeLessThanOrEqual(planetLook.offsetX);
    expect(spec.offsetY).toBeGreaterThanOrEqual(-planetLook.offsetY);
    expect(spec.offsetY).toBeLessThanOrEqual(planetLook.offsetY);
    expect(spec.bands).toBeGreaterThanOrEqual(planetLook.minBands);
    expect(spec.bands).toBeLessThanOrEqual(planetLook.maxBands);
    expect(spec.slide === -1 || spec.slide === 1).toBe(true);
  });

  it('places planets in the corners and across the rest of the frame', () => {
    const specs = Array.from({ length: 48 }, (_, index) => planetSpec(index, 0));
    const corner = specs.some(
      (spec) =>
        Math.abs(spec.offsetX) > planetLook.offsetX * 0.75 &&
        Math.abs(spec.offsetY) > planetLook.offsetY * 0.7,
    );
    const middle = specs.some(
      (spec) =>
        Math.abs(spec.offsetX) < planetLook.offsetX * 0.35 &&
        Math.abs(spec.offsetY) < planetLook.offsetY * 0.35,
    );

    expect(planetLook.offsetX).toBeGreaterThan(0.85);
    expect(planetLook.offsetY).toBeGreaterThan(0.75);
    expect(corner).toBe(true);
    expect(middle).toBe(true);
  });

  it('hides every slot before the first planet enters', () => {
    const origin = 2.7;
    const first = planetSpec(0, origin);

    expect(planetForSlot(0, first.meetAt - planetView.lead - 0.01, origin)).toBeNull();
    expect(planetForSlot(1, first.meetAt - planetView.lead - 0.01, origin)).toBeNull();
  });

  it('shows the current planet in the first slot at the meeting', () => {
    const origin = 2.7;
    const first = planetSpec(0, origin);

    expect(planetForSlot(0, first.meetAt, origin)?.index).toBe(0);
  });

  it('leaves the sky empty between planets', () => {
    const origin = 0;
    const first = planetSpec(0, origin);
    const second = planetSpec(1, origin);
    const between = first.meetAt + planetView.trail + 0.001;

    expect(between).toBeLessThan(second.meetAt - planetView.lead);
    expect(planetForSlot(0, first.meetAt, origin)?.index).toBe(0);
    expect(planetForSlot(1, first.meetAt, origin)).toBeNull();
    expect(planetForSlot(0, between, origin)).toBeNull();
    expect(planetForSlot(1, between, origin)).toBeNull();
  });

  it('picks a different size for each planet inside the range', () => {
    const min = planetLook.baseScale * planetLook.minScale;
    const max = planetLook.baseScale * planetLook.maxScale;
    const scales = Array.from({ length: 12 }, (_, index) => planetSpec(index, 0).scale);

    for (const scale of scales) {
      expect(scale).toBeGreaterThanOrEqual(min);
      expect(scale).toBeLessThanOrEqual(max);
    }

    const spread = Math.max(...scales) - Math.min(...scales);
    expect(spread).toBeGreaterThan(planetLook.baseScale);
  });
});
