import { describe, expect, it } from 'vitest';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { sunApproach, sunView } from '@/components/SunPlanet/constants';
import { sampleSunApproach } from '@/components/SunPlanet/utils/approach';

describe('sampleSunApproach', () => {
  it('starts small and far on the flight station', () => {
    const sample = sampleSunApproach(0);
    expect(sample.scale).toBeCloseTo(1);
    expect(sample.distance).toBeCloseTo(sunView.distance);
    expect(sample.opacity).toBeCloseTo(1);
    expect(sample.inFrame).toBe(true);
  });

  it('comes closer and grows while approaching', () => {
    const mid = sampleSunApproach(flightMotionConfig.passAt * 0.5);
    expect(mid.grown).toBeCloseTo(0.5);
    expect(mid.scale).toBeCloseTo(1 + (sunApproach.maxScale - 1) * 0.5);
    expect(mid.distance).toBeLessThan(sunView.distance);
    expect(mid.distance).toBeGreaterThan(sunView.nearDistance);
  });

  it('is fully grown at the meeting', () => {
    const sample = sampleSunApproach(flightMotionConfig.passAt);
    expect(sample.scale).toBeCloseTo(sunApproach.maxScale);
    expect(sample.distance).toBeCloseTo(sunView.nearDistance);
  });

  it('flares as the ship enters on a through pass', () => {
    const leave =
      flightMotionConfig.passAt +
      (1 - flightMotionConfig.passAt) * sunApproach.flareSpan * 0.5;
    const sample = sampleSunApproach(leave, 'through');
    expect(sample.scale).toBeGreaterThan(sunApproach.maxScale);
    expect(sample.inFrame).toBe(true);
    expect(sample.opacity).toBeCloseTo(1);
  });

  it('vanishes after the ship passes through', () => {
    const sample = sampleSunApproach(1, 'through');
    expect(sample.inFrame).toBe(false);
    expect(sample.opacity).toBeCloseTo(0);
  });

  it('drops behind quickly on a past pass', () => {
    const earlyLeave =
      flightMotionConfig.passAt +
      (1 - flightMotionConfig.passAt) * sunApproach.pastRecede * 0.8;
    const sample = sampleSunApproach(earlyLeave, 'past', -1);

    expect(sample.distance).toBeGreaterThan(
      (sunView.nearDistance + sunView.behindDistance) * 0.35,
    );
    expect(sample.scale).toBeLessThan(sunApproach.maxScale * 0.7);
  });

  it('drifts aside gradually while falling behind', () => {
    const earlyLeave =
      flightMotionConfig.passAt + (1 - flightMotionConfig.passAt) * 0.25;
    const left = sampleSunApproach(earlyLeave, 'past', -1);
    const right = sampleSunApproach(earlyLeave, 'past', 1);

    expect(left.offsetX).toBeLessThan(sunView.offsetX);
    expect(right.offsetX).toBeGreaterThan(sunView.offsetX);
    expect(Math.abs(left.offsetX - sunView.offsetX)).toBeLessThan(
      sunApproach.pastSlide * 0.2,
    );
  });

  it('ends far aside and behind after a past pass', () => {
    const sample = sampleSunApproach(1, 'past', -1);
    expect(sample.offsetX).toBeCloseTo(
      sunView.offsetX - sunApproach.pastSlide,
    );
    expect(sample.distance).toBeCloseTo(sunView.behindDistance);
    expect(sample.inFrame).toBe(true);
    expect(sample.opacity).toBeGreaterThan(0.4);
  });
});
