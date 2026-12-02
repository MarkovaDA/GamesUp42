import { describe, expect, it } from 'vitest';
import { planetLook, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSpec } from '@/modules/RandomPlanet/types';
import { samplePlanetApproach } from '@/modules/RandomPlanet/utils/approach';

const spec: PlanetSpec = {
  bands: 4,
  hue: 0.2,
  index: 0,
  meetAt: 10,
  offsetX: 0.2,
  offsetY: -0.1,
  scale: 8,
  seed: 0.4,
  slide: 1,
  spin: 0.2,
};

describe('samplePlanetApproach', () => {
  it('starts far, small, and faded', () => {
    const sample = samplePlanetApproach(spec.meetAt - planetView.lead, spec);

    expect(sample.distance).toBeCloseTo(planetView.distance);
    expect(sample.scale).toBeCloseTo(spec.scale * planetLook.farScale);
    expect(sample.opacity).toBeCloseTo(0);
    expect(sample.inFrame).toBe(false);
    expect(sample.offsetX).toBeCloseTo(spec.offsetX);
  });

  it('is nearest and full size at the meeting', () => {
    const sample = samplePlanetApproach(spec.meetAt, spec);

    expect(sample.distance).toBeCloseTo(planetView.nearDistance);
    expect(sample.scale).toBeCloseTo(spec.scale);
    expect(sample.opacity).toBeCloseTo(1);
    expect(sample.inFrame).toBe(true);
    expect(sample.offsetX).toBeCloseTo(spec.offsetX);
    expect(sample.offsetY).toBeCloseTo(spec.offsetY);
  });

  it('grows and fades in while it is still closing', () => {
    const span = planetView.lead + planetView.trail;
    const early = samplePlanetApproach(spec.meetAt - planetView.lead + span * 0.04, spec);
    const later = samplePlanetApproach(spec.meetAt - planetView.lead + span * 0.1, spec);

    expect(later.distance).toBeLessThan(early.distance);
    expect(later.scale).toBeGreaterThan(early.scale);
    expect(later.opacity).toBeGreaterThan(early.opacity);
    expect(later.opacity).toBeLessThan(1);
  });

  it('slides aside and falls behind after the meeting', () => {
    const sample = samplePlanetApproach(spec.meetAt + planetView.trail, spec);

    expect(sample.distance).toBeCloseTo(planetView.behindDistance);
    expect(sample.scale).toBeCloseTo(spec.scale * planetLook.behindScale);
    expect(sample.offsetX).toBeGreaterThan(spec.offsetX);
    expect(sample.opacity).toBeCloseTo(0);
    expect(sample.inFrame).toBe(false);
  });

  it('leaves toward the other side when the slide is negative', () => {
    const left = samplePlanetApproach(spec.meetAt + planetView.trail * 0.7, {
      ...spec,
      slide: -1,
    });

    expect(left.offsetX).toBeLessThan(spec.offsetX);
  });
});
