import { describe, expect, it } from 'vitest';
import { flightMotionConfig } from '@/components/SpaceShip/config';
import { FlightMotionService } from '@/components/SpaceShip/services/FlightMotionService';

const frame = 1 / 60;

function createService() {
  return new FlightMotionService(flightMotionConfig, 1);
}

function secondsUntilFlybyEnds(service: FlightMotionService) {
  let seconds = 0;
  while (service.encounter < 1 && seconds < 60) {
    service.update(frame);
    seconds += frame;
  }
  return seconds;
}

describe('FlightMotionService', () => {
  it('starts at cruise speed and the configured cycle phase', () => {
    const service = createService();
    expect(service.velocity).toBe(flightMotionConfig.cruiseSpeed);
    expect(service.phase).toBeCloseTo(flightMotionConfig.startPhase);
    expect(service.encounter).toBe(0);
  });

  it('passes the sun in encounterDuration seconds at cruise speed', () => {
    expect(secondsUntilFlybyEnds(createService())).toBeCloseTo(
      flightMotionConfig.encounterDuration,
      0,
    );
  });

  it('passes the sun much faster while accelerating', () => {
    const service = createService();
    service.setAccelerating(true);
    const seconds = secondsUntilFlybyEnds(service);
    expect(seconds).toBeGreaterThan(flightMotionConfig.encounterDuration / flightMotionConfig.encounterBoost);
    expect(seconds).toBeLessThan(6);
  });

  it('passes the sun only once', () => {
    const service = createService();
    secondsUntilFlybyEnds(service);
    service.update(frame);
    expect(service.encounter).toBe(1);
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
    service.update(5);
    expect(service.encounter).toBeCloseTo(
      flightMotionConfig.maxStep / flightMotionConfig.encounterDuration,
    );
  });
});
