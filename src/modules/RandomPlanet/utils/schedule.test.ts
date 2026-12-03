import { describe, expect, it } from 'vitest';
import { planetLook, planetOrbit, planetRing, planetSchedule, planetView } from '@/modules/RandomPlanet/constants';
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

  it('starts each planet at its own point on the orbit', () => {
    const specs = Array.from({ length: 16 }, (_, index) => planetSpec(index, 0));
    const phases = new Set(specs.map((spec) => spec.orbit.toFixed(4)));

    for (const spec of specs) {
      expect(spec.orbit).toBeGreaterThanOrEqual(0);
      expect(spec.orbit).toBeLessThan(Math.PI * 2);
    }

    expect(phases.size).toBe(specs.length);
  });

  it('picks a different orbit diameter for each planet', () => {
    const diameters = Array.from({ length: 12 }, (_, index) => planetSpec(index, 0).orbitDiameter);

    for (const diameter of diameters) {
      expect(diameter).toBeGreaterThanOrEqual(planetOrbit.minDiameter);
      expect(diameter).toBeLessThanOrEqual(planetOrbit.maxDiameter);
    }

    const spread = Math.max(...diameters) - Math.min(...diameters);
    expect(spread).toBeGreaterThan((planetOrbit.maxDiameter - planetOrbit.minDiameter) * 0.4);
  });

  it('gives each planet its own ellipse shape', () => {
    const flats = Array.from({ length: 12 }, (_, index) => planetSpec(index, 0).orbitFlatten);

    for (const flatten of flats) {
      expect(flatten).toBeGreaterThanOrEqual(planetOrbit.minFlatten);
      expect(flatten).toBeLessThanOrEqual(planetOrbit.maxFlatten);
    }

    const spread = Math.max(...flats) - Math.min(...flats);
    expect(spread).toBeGreaterThan((planetOrbit.maxFlatten - planetOrbit.minFlatten) * 0.4);
  });

  it('gives rings only to some planets', () => {
    const specs = Array.from({ length: 24 }, (_, index) => planetSpec(index, 0));
    const ringed = specs.filter((spec) => spec.ringOuter > 0);

    expect(ringed.length).toBeGreaterThan(2);
    expect(ringed.length).toBeLessThan(specs.length - 2);

    for (const spec of ringed) {
      expect(spec.ringOuter).toBeGreaterThanOrEqual(planetRing.minOuter);
      expect(spec.ringOuter).toBeLessThanOrEqual(planetRing.maxOuter);
      expect(spec.ringTilt).toBeGreaterThanOrEqual(planetRing.minTilt);
      expect(spec.ringTilt).toBeLessThanOrEqual(planetRing.maxTilt);
    }
  });

  it('turns every planet slowly, either way', () => {
    const specs = Array.from({ length: 24 }, (_, index) => planetSpec(index, 0));

    for (const spec of specs) {
      const spin = Math.abs(spec.spin);

      expect(spin).toBeGreaterThanOrEqual(planetLook.minSpin);
      expect(spin).toBeLessThanOrEqual(planetLook.maxSpin);
    }

    expect(new Set(specs.map((spec) => Math.sign(spec.spin))).size).toBe(2);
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
