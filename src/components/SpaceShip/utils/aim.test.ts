import { describe, expect, it } from 'vitest';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { spaceShipControl } from '@/components/SpaceShip/constants';
import {
  aimIntersectsSun,
  evaluateSunMeeting,
  sampleAimPoint,
} from '@/components/SpaceShip/utils';

describe('sampleAimPoint', () => {
  it('stays at the sun center when aim is zero', () => {
    const sample = sampleAimPoint();
    expect(sample.x).toBeCloseTo(0);
    expect(sample.y).toBeCloseTo(0);
  });

  it('spreads sideways with lasting aim', () => {
    const steered = sampleAimPoint({ x: 1, y: 0 });
    expect(steered.x).toBeCloseTo(spaceShipControl.aimSpreadX);
    expect(steered.y).toBeCloseTo(0);
  });
});

describe('aimIntersectsSun', () => {
  it('counts center aim as through', () => {
    const aim = sampleAimPoint({ x: 0, y: 0 });
    expect(aimIntersectsSun(aim.x, aim.y)).toBe(true);
  });

  it('counts a clear side aim as past', () => {
    const aim = sampleAimPoint({ x: 0.55, y: 0 });
    expect(aimIntersectsSun(aim.x, aim.y)).toBe(false);
  });

  it('counts a full side aim as past', () => {
    const aim = sampleAimPoint({ x: 1, y: 0 });
    expect(aimIntersectsSun(aim.x, aim.y)).toBe(false);
  });
});

describe('evaluateSunMeeting', () => {
  it('waits until passAt while still approaching', () => {
    expect(
      evaluateSunMeeting(flightMotionConfig.passAt * 0.5, 'approach', {
        x: 0,
        y: 0,
      }),
    ).toBeNull();
  });

  it('locks through on center aim at the meeting', () => {
    const decision = evaluateSunMeeting(flightMotionConfig.passAt, 'approach', {
      x: 0,
      y: 0,
    });
    expect(decision).toEqual({ hits: true, missSide: 0 });
  });

  it('locks past on side aim at the meeting', () => {
    const decision = evaluateSunMeeting(flightMotionConfig.passAt, 'approach', {
      x: 1,
      y: 0,
    });
    expect(decision?.hits).toBe(false);
    expect(decision?.missSide).toBe(1);
  });

  it('does nothing once passage is already locked', () => {
    expect(
      evaluateSunMeeting(1, 'through', { x: 1, y: 0 }),
    ).toBeNull();
  });
});
