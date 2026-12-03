import { describe, expect, it } from 'vitest';
import { flightMotionConfig } from '@/modules/SpaceShip/config';
import { hullBurn, hullSwallow } from '@/modules/SpaceShip/constants';
import { FlightMotionService } from '@/modules/SpaceShip/services/FlightMotionService';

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
    expect(service.chanceTime).toBe(0);
  });

  it('counts chance time in seconds and keeps it after a loss', () => {
    const service = createService();
    service.setAccelerating(true);
    for (let i = 0; i < 60; i += 1) service.update(frame);

    expect(service.chanceTime).toBeCloseTo(1);

    service.ignite();
    let guard = 0;
    while (service.returns === 0 && guard < 400) {
      service.update(frame);
      guard += 1;
    }

    expect(service.chanceTime).toBeGreaterThan(hullBurn.duration);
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

  it('locks through or past once from coordinate overlap', () => {
    const service = createService();
    expect(service.passage).toBe('approach');

    service.resolvePassage(true);
    expect(service.passage).toBe('through');

    service.resolvePassage(false);
    expect(service.passage).toBe('through');
  });

  it('locks past when coordinates miss the sun', () => {
    const service = createService();
    expect(service.resolvePassage(false, 1)).toBe(true);
    expect(service.passage).toBe('past');
    expect(service.pastSide).toBe(-1);
    expect(service.resolvePassage(false, 1)).toBe(false);
  });

  it('kicks forward speed for a dodge shove', () => {
    const service = createService();
    const before = service.velocity;
    service.kickForward(2);
    expect(service.velocity).toBeGreaterThan(before);
    expect(service.velocity).toBeCloseTo(
      flightMotionConfig.boostSpeed * flightMotionConfig.boostKick * 2,
    );
  });

  it('slides the sun opposite the dodge side on a past pass', () => {
    const leftDodge = createService();
    leftDodge.resolvePassage(false, -1);
    expect(leftDodge.pastSide).toBe(1);

    const rightDodge = createService();
    rightDodge.resolvePassage(false, 1);
    expect(rightDodge.pastSide).toBe(-1);
  });

  it('defaults past sun slide to the right when missSide is zero', () => {
    const service = createService();
    service.resolvePassage(false, 0);
    expect(service.passage).toBe('past');
    expect(service.pastSide).toBe(1);
  });

  it('resets encounter and passage to the start', () => {
    const service = createService();
    service.resolvePassage(true);
    for (let i = 0; i < 120; i += 1) service.update(frame);
    expect(service.encounter).toBeGreaterThan(0);
    expect(service.passage).toBe('through');

    service.reset();
    expect(service.encounter).toBe(0);
    expect(service.passage).toBe('approach');
    expect(service.pastSide).toBe(0);
    expect(service.velocity).toBe(flightMotionConfig.cruiseSpeed);
    expect(service.burn).toBe(0);
  });

  it('burns only after the ship hits the sun', () => {
    const service = createService();
    service.update(1);
    expect(service.burn).toBe(0);

    service.resolvePassage(false, 1);
    service.update(1);
    expect(service.burn).toBe(0);

    const hit = createService();
    hit.resolvePassage(true);
    const steps = Math.round((hullBurn.duration * 0.5) / frame);
    for (let i = 0; i < steps; i += 1) hit.update(frame);
    expect(hit.burn).toBeGreaterThan(0.4);
    expect(hit.burn).toBeLessThan(0.6);
    expect(hit.burning).toBe(true);
  });

  it('burns after a planet hit the same way as the sun', () => {
    const service = createService();
    expect(service.burning).toBe(false);

    service.ignite();
    const steps = Math.round((hullBurn.duration * 0.5) / frame);
    for (let i = 0; i < steps; i += 1) service.update(frame);

    expect(service.burning).toBe(true);
    expect(service.burn).toBeGreaterThan(0.4);
    expect(service.burn).toBeLessThan(0.6);
    expect(service.passage).toBe('approach');

    service.reset();
    expect(service.burning).toBe(false);
    expect(service.burn).toBe(0);
  });

  it('returns after a planet burn and ignores the planet still covering it', () => {
    const service = createService();
    service.coverHull();
    expect(service.burning).toBe(true);
    expect(service.returns).toBe(0);

    let guard = 0;
    while (service.returns === 0 && guard < 400) {
      service.update(frame);
      service.coverHull();
      guard += 1;
    }

    expect(service.burning).toBe(false);
    expect(service.burn).toBe(0);
    expect(service.returns).toBe(1);

    service.update(frame);
    service.coverHull();
    expect(service.burning).toBe(false);

    service.update(frame);
    service.update(frame);
    service.coverHull();
    expect(service.burning).toBe(true);
  });

  it('returns after flying through the sun and starts a new sun approach', () => {
    const service = createService();
    service.resolvePassage(true);
    expect(service.burning).toBe(true);

    let guard = 0;
    while (service.returns === 0 && guard < 400) {
      service.update(frame);
      guard += 1;
    }

    expect(service.burning).toBe(false);
    expect(service.burn).toBe(0);
    expect(service.returns).toBe(1);
    expect(service.passage).toBe('approach');
    expect(service.encounter).toBe(0);
    expect(service.pastSide).toBe(0);
  });

  it('hauls the hull into the hole, then starts a new chance', () => {
    const service = createService();
    expect(service.catchHull()).toBe(true);
    expect(service.catchHull()).toBe(false);
    expect(service.swallowing).toBe(true);
    expect(service.ignite()).toBeUndefined();
    expect(service.burning).toBe(false);
    expect(service.resolvePassage(true)).toBe(false);

    service.coverHull();
    expect(service.burning).toBe(false);

    const steps = Math.round((hullSwallow.duration * 0.5) / frame);
    for (let i = 0; i < steps; i += 1) service.update(frame);
    expect(service.swallow).toBeGreaterThan(0.4);
    expect(service.swallow).toBeLessThan(0.6);

    let guard = 0;
    while (service.returns === 0 && guard < 400) {
      service.update(frame);
      guard += 1;
    }

    expect(service.swallowing).toBe(false);
    expect(service.swallow).toBe(0);
    expect(service.returns).toBe(1);
    expect(service.encounter).toBe(0);
    expect(service.passage).toBe('approach');
  });

  it('does not swallow a hull that is already burning', () => {
    const service = createService();
    service.ignite();
    expect(service.catchHull()).toBe(false);
    expect(service.swallowing).toBe(false);
    expect(service.burning).toBe(true);
  });
});
