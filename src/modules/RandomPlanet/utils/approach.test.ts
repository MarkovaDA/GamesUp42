import { describe, expect, it } from 'vitest';
import { planetLook, planetOrbit, planetView } from '@/modules/RandomPlanet/constants';
import type { PlanetSpec } from '@/modules/RandomPlanet/types';
import { samplePlanetApproach } from '@/modules/RandomPlanet/utils/approach';

const spec: PlanetSpec = {
  bands: 4,
  hue: 0.2,
  index: 0,
  meetAt: 10,
  offsetX: 0.2,
  offsetY: -0.1,
  orbit: -Math.PI / 2,
  orbitDiameter: 0.48,
  orbitFlatten: 0.625,
  scale: 8,
  seed: 0.4,
  slide: 1,
  spin: 0.2,
};

function onEllipse(sample: { offsetX: number; offsetY: number }, planet: PlanetSpec = spec) {
  const radiusX = planet.orbitDiameter / 2;
  const radiusY = radiusX * planet.orbitFlatten;
  const dx = (sample.offsetX - planet.offsetX) / radiusX;
  const dy = (sample.offsetY - planet.offsetY) / radiusY;

  return dx * dx + dy * dy;
}

describe('samplePlanetApproach', () => {
  it('starts far, small, and faded', () => {
    const sample = samplePlanetApproach(spec.meetAt - planetView.lead, spec);

    expect(sample.distance).toBeCloseTo(planetView.distance);
    expect(sample.scale).toBeCloseTo(spec.scale * planetLook.farScale);
    expect(sample.opacity).toBeCloseTo(0);
    expect(sample.inFrame).toBe(false);
    expect(sample.offsetX).toBeCloseTo(spec.offsetX);
    expect(sample.offsetY).toBeCloseTo(spec.offsetY - (spec.orbitDiameter / 2) * spec.orbitFlatten);
  });

  it('is nearest and full size at the meeting', () => {
    const sample = samplePlanetApproach(spec.meetAt, spec);

    expect(sample.distance).toBeCloseTo(planetView.nearDistance);
    expect(sample.scale).toBeCloseTo(spec.scale);
    expect(sample.opacity).toBeCloseTo(1);
    expect(sample.inFrame).toBe(true);
    expect(onEllipse(sample)).toBeCloseTo(1);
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

  it('falls behind after the meeting', () => {
    const sample = samplePlanetApproach(spec.meetAt + planetView.trail, spec);

    expect(sample.distance).toBeCloseTo(planetView.behindDistance);
    expect(sample.scale).toBeCloseTo(spec.scale * planetLook.behindScale);
    expect(sample.opacity).toBeCloseTo(0);
    expect(sample.inFrame).toBe(false);
  });

  it('walks its ellipse once during the pass', () => {
    const start = samplePlanetApproach(spec.meetAt - planetView.lead, spec);
    const later = samplePlanetApproach(spec.meetAt, spec);
    const end = samplePlanetApproach(spec.meetAt + planetView.trail, spec);

    expect(later.offsetX).not.toBeCloseTo(start.offsetX);
    expect(onEllipse(later)).toBeCloseTo(1);
    expect(end.offsetX).toBeCloseTo(start.offsetX);
    expect(end.offsetY).toBeCloseTo(start.offsetY);
  });

  it('stays farther from the center on a wider ellipse', () => {
    const progress = spec.meetAt - planetView.lead;
    const narrow = samplePlanetApproach(progress, {
      ...spec,
      orbitDiameter: planetOrbit.minDiameter,
    });
    const wide = samplePlanetApproach(progress, {
      ...spec,
      orbitDiameter: planetOrbit.maxDiameter,
    });
    const reach = (sample: { offsetX: number; offsetY: number }) => {
      const dx = sample.offsetX - spec.offsetX;
      const dy = sample.offsetY - spec.offsetY;

      return dx * dx + dy * dy;
    };

    expect(reach(wide)).toBeGreaterThan(reach(narrow));
  });

  it('walks the other way when the slide is negative', () => {
    const progress = spec.meetAt - planetView.lead * 0.5;
    const right = samplePlanetApproach(progress, spec);
    const left = samplePlanetApproach(progress, { ...spec, slide: -1 });

    expect(right.offsetX).toBeGreaterThan(spec.offsetX);
    expect(left.offsetX).toBeLessThan(spec.offsetX);
  });
});
