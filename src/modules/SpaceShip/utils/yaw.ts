import { Quaternion, Vector3 } from 'three';

const viewUp = new Vector3(0, 1, 0);

/**
 * Camera yaw that looks along a nose direction. Holds the previous yaw when the nose is vertical.
 * Рыскание камеры вдоль носа. У вертикального носа оставляет прежний угол.
 */
export function cameraYawForNose(x: number, z: number, previous: number) {
  if (x * x + z * z < 0.04) {
    return previous;
  }

  return Math.atan2(x, -z);
}

/**
 * Yaws the hull around the view's up axis.
 * Screen-left stays left after the ship has rolled or pitched over.
 * Рыскает корпус вокруг верха кадра.
 * Лево на экране остаётся левом после переворота креном или тангажем.
 */
export function yawInView(orientation: Quaternion, angle: number, turn: Quaternion) {
  if (angle === 0) {
    return;
  }

  turn.setFromAxisAngle(viewUp, angle);
  orientation.premultiply(turn);
}
