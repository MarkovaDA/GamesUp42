import { Vector3, type Camera, type PerspectiveCamera } from 'three';
import type { ViewSize } from '@/components/Scene/types';

/**
 * Places scene objects in the camera frustum by distance and screen offsets.
 * Shared by the ship and the sun so both stay framed the same way.
 * Ставит объекты сцены в кадр камеры по дистанции и экранным смещениям.
 * Общий для корабля и солнца, чтобы оба кадрировались одинаково.
 */
export class CameraViewService {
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
}
