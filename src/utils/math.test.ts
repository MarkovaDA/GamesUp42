import { describe, expect, it } from 'vitest';
import { clamp01, lerp, smoothStep, smoothStepSlope } from '@/utils/math';

describe('clamp01', () => {
  it('keeps values inside 0..1', () => {
    expect(clamp01(-2)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(3)).toBe(1);
  });
});

describe('lerp', () => {
  it('hits both ends and the middle', () => {
    expect(lerp(2, 6, 0)).toBe(2);
    expect(lerp(2, 6, 1)).toBe(6);
    expect(lerp(2, 6, 0.5)).toBe(4);
  });

  it('does not clamp progress', () => {
    expect(lerp(0, 10, 1.5)).toBe(15);
  });
});

describe('smoothStep', () => {
  it('goes from 0 to 1 symmetrically and clamps input', () => {
    expect(smoothStep(-1)).toBe(0);
    expect(smoothStep(0)).toBe(0);
    expect(smoothStep(0.5)).toBe(0.5);
    expect(smoothStep(1)).toBe(1);
    expect(smoothStep(2)).toBe(1);
    expect(smoothStep(0.25) + smoothStep(0.75)).toBeCloseTo(1);
  });

  it('matches its slope', () => {
    const value = 0.3;
    const epsilon = 1e-5;
    const numeric = (smoothStep(value + epsilon) - smoothStep(value - epsilon)) / (2 * epsilon);
    expect(smoothStepSlope(value)).toBeCloseTo(numeric, 4);
    expect(smoothStepSlope(0)).toBe(0);
    expect(smoothStepSlope(1)).toBe(0);
  });
});
