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
  ringOuter: 0,
  ringTilt: 0,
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
    expect(sample.offsetY).toBeCloseTo(spec.offsetY);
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
    const early = samplePlanetApproach(spec.meetAt - planetView.lead + span * 0.02, spec);
    const later = samplePlanetApproach(spec.meetAt - planetView.lead + span * 0.045, spec);

    expect(later.distance).toBeLessThan(early.distance);
    expect(later.scale).toBeGreaterThan(early.scale);
    expect(later.opacity).toBeGreaterThan(early.opacity);
    expect(later.opacity).toBeLessThan(1);
  });

  it('is already solid while it is still far and small', () => {
    const progress = spec.meetAt - planetView.lead * (1 - planetLook.fadeIn);
    const sample = samplePlanetApproach(progress, spec);
    const midway = samplePlanetApproach(spec.meetAt - planetView.lead * 0.45, spec);

    expect(sample.opacity).toBeCloseTo(1);
    expect(sample.distance).toBeGreaterThan((planetView.distance + planetView.nearDistance) / 2);
    expect(sample.scale).toBeLessThan(spec.scale * 0.5);
    expect(midway.opacity).toBeCloseTo(1);
    expect(midway.distance).toBeGreaterThan(planetView.nearDistance);
    expect(midway.scale).toBeGreaterThan(sample.scale);
    expect(midway.scale).toBeLessThan(spec.scale);
  });

  it('drifts back and fades after the ship reaches it', () => {
    const reached = samplePlanetApproach(spec.meetAt, spec);
    const leaving = samplePlanetApproach(spec.meetAt + planetView.trail * 0.45, spec);
    const gone = samplePlanetApproach(spec.meetAt + planetView.trail, spec);

    expect(leaving.distance).toBeGreaterThan(reached.distance);
    expect(leaving.distance).toBeLessThan(planetView.departDistance);
    expect(leaving.scale).toBeCloseTo(reached.scale);
    expect(leaving.offsetX).toBeCloseTo(reached.offsetX);
    expect(leaving.offsetY).toBeCloseTo(reached.offsetY);
    expect(leaving.opacity).toBeGreaterThan(0.5);
    expect(leaving.opacity).toBeLessThan(1);
    expect(gone.distance).toBeCloseTo(planetView.departDistance);
    expect(gone.opacity).toBeCloseTo(0);
    expect(gone.inFrame).toBe(false);
    expect(gone.offsetX).toBeCloseTo(reached.offsetX);
    expect(gone.offsetY).toBeCloseTo(reached.offsetY);
  });

  it('stops on its ellipse when the ship arrives', () => {
    const start = samplePlanetApproach(spec.meetAt - planetView.lead, spec);
    const reached = samplePlanetApproach(spec.meetAt, spec);

    expect(start.offsetX).toBeCloseTo(spec.offsetX);
    expect(start.offsetY).toBeCloseTo(spec.offsetY);
    expect(onEllipse(reached)).toBeCloseTo(1);
  });

  it('stays farther from the center on a wider ellipse', () => {
    const progress = spec.meetAt;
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
