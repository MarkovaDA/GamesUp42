import { describe, expect, it } from 'vitest';
import { clamp01, clampUnit, lerp, smoothStep, wrap } from '@/shared/utils/math';

describe('clamp01', () => {
  it('keeps values inside 0..1', () => {
    expect(clamp01(-2)).toBe(0);
    expect(clamp01(0.4)).toBe(0.4);
    expect(clamp01(3)).toBe(1);
  });
});

describe('clampUnit', () => {
  it('keeps values inside −1…1', () => {
    expect(clampUnit(-2)).toBe(-1);
    expect(clampUnit(0.4)).toBe(0.4);
    expect(clampUnit(3)).toBe(1);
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
});

describe('wrap', () => {
  it('folds values into [0, span)', () => {
    expect(wrap(0, 10)).toBe(0);
    expect(wrap(10, 10)).toBe(0);
    expect(wrap(12, 10)).toBe(2);
    expect(wrap(-1, 10)).toBe(9);
    expect(wrap(-12, 10)).toBe(8);
  });
});
