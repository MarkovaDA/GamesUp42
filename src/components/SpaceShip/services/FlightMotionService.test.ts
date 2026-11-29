import { describe, expect, it } from 'vitest';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { FlightMotionService } from '@/components/SpaceShip/services/FlightMotionService';

const frame = 1 / 60;

function createService() {
  return new FlightMotionService(flightMotionConfig, 1);
}

describe('FlightMotionService', () => {
  it('starts at cruise speed and the configured cycle phase', () => {
    const service = createService();
    expect(service.velocity).toBe(flightMotionConfig.cruiseSpeed);
    expect(service.phase).toBeCloseTo(flightMotionConfig.startPhase);
    expect(service.encounter).toBe(0);
  });

  it('reaches the sun when approachDistance has been flown', () => {
    const service = createService();
    const needed =
      (flightMotionConfig.approachDistance * flightMotionConfig.duration) /
      flightMotionConfig.cruiseSpeed;
    let seconds = 0;
    while (service.encounter < 1 && seconds < needed + 1) {
      service.update(frame);
      seconds += frame;
    }
    expect(service.encounter).toBe(1);
    expect(seconds).toBeCloseTo(needed, 0);
  });

  it('caps speed at boostSpeed and returns to cruiseSpeed after release', () => {
    const service = createService();
    service.setAccelerating(true);
    for (let i = 0; i < 600; i += 1) service.update(frame);
    expect(service.velocity).toBeCloseTo(flightMotionConfig.boostSpeed);
    expect(service.thrust).toBeGreaterThan(0.9);

    service.setAccelerating(false);
    for (let i = 0; i < 600; i += 1) service.update(frame);
    expect(service.velocity).toBeCloseTo(flightMotionConfig.cruiseSpeed);
    expect(service.thrust).toBeLessThan(0.1);
  });

  it('cuts a long pause down to maxStep', () => {
    const service = createService();
    const before = service.progress;
    service.update(5);
    const expected =
      (flightMotionConfig.cruiseSpeed * flightMotionConfig.maxStep) / flightMotionConfig.duration;
    expect(service.progress - before).toBeCloseTo(expected, 6);
  });
});
