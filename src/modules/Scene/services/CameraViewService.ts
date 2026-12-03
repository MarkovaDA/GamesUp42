import { Vector2, Vector3, type Camera, type PerspectiveCamera } from 'three';
import type { ViewSize } from '@/modules/Scene/types';

/**
 * Places scene objects in the camera frustum by distance and screen offsets.
 * Shared by the ship and the sun so both stay framed the same way.
 * Ставит объекты сцены в кадр камеры по дистанции и экранным смещениям.
 * Общий для корабля и солнца, чтобы оба кадрировались одинаково.
 */
export class CameraViewService {
  private readonly delta = new Vector3();
  private readonly forward = new Vector3();
  private readonly right = new Vector3();
  private readonly up = new Vector3();

  /**
   * Writes world position into `target`: ahead of the camera at `distance`,
   * shifted by `offsetX` / `offsetY` in screen fractions (−1…1).
   * Пишет мировую позицию в `target`: перед камерой на `distance`,
   * со сдвигом `offsetX` / `offsetY` в долях кадра (−1…1).
   */
  place(
    target: Vector3,
    camera: Camera,
    size: ViewSize,
    distance: number,
    offsetX: number,
    offsetY: number,
  ) {
    const perspective = camera as PerspectiveCamera;
    const halfHeight = Math.tan((perspective.fov * Math.PI) / 360) * distance;
    const halfWidth = halfHeight * (size.width / Math.max(size.height, 1));

    camera.getWorldDirection(this.forward);
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);

    target
      .copy(camera.position)
      .addScaledVector(this.forward, distance)
      .addScaledVector(this.right, halfWidth * offsetX)
      .addScaledVector(this.up, halfHeight * offsetY);
  }

  /**
   * Writes the screen offset (−1…1) of a world `point` into `target`.
   * Пишет экранное смещение (−1…1) мировой точки `point` в `target`.
   */
  screenOffset(point: Vector3, camera: Camera, size: ViewSize, target: Vector2) {
    const perspective = camera as PerspectiveCamera;

    camera.getWorldDirection(this.forward);
    this.right.setFromMatrixColumn(camera.matrixWorld, 0);
    this.up.setFromMatrixColumn(camera.matrixWorld, 1);
    this.delta.copy(point).sub(camera.position);

    const depth = Math.max(this.delta.dot(this.forward), 0.001);
    const halfHeight = Math.tan((perspective.fov * Math.PI) / 360) * depth;
    const halfWidth = halfHeight * (size.width / Math.max(size.height, 1));

    target.set(
      this.delta.dot(this.right) / halfWidth,
      this.delta.dot(this.up) / halfHeight,
    );
  }
}
