import { Euler, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { cameraYawForNose, yawInView } from '@/modules/SpaceShip/utils';

const group = new Quaternion().setFromEuler(new Euler(0, -Math.PI / 2, 0));

function screenX(orientation: Quaternion) {
  return new Vector3(-1, 0, 0).applyQuaternion(orientation).applyQuaternion(group).x;
}

describe('cameraYawForNose', () => {
  it('looks along -Z when the nose points forward', () => {
    expect(cameraYawForNose(0, -1, 0)).toBeCloseTo(0);
  });

  it('turns left when the nose points to screen-left', () => {
    expect(cameraYawForNose(-1, 0, 0)).toBeCloseTo(-Math.PI / 2);
  });

  it('keeps the previous yaw when the nose is straight up', () => {
    expect(cameraYawForNose(0, 0, 1.2)).toBeCloseTo(1.2);
  });
});

describe('yawInView', () => {
  it('moves the nose to screen-left when the hull is upright', () => {
    const orientation = new Quaternion();
    const before = screenX(orientation);

    yawInView(orientation, 0.4, new Quaternion());

    expect(screenX(orientation)).toBeLessThan(before);
  });

  it('keeps screen-left after the hull is rolled upside down', () => {
    const orientation = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI);
    const before = screenX(orientation);

    yawInView(orientation, 0.4, new Quaternion());

    expect(screenX(orientation)).toBeLessThan(before);
  });
});
