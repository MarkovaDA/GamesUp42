import { type Camera, type PerspectiveCamera, type Vector3 } from 'three';

type ViewSize = {
  width: number;
  height: number;
};

type ViewAxes = {
  forward: Vector3;
  right: Vector3;
  up: Vector3;
};

// todo: refactor and remove вынести в отдельный сервис
export function placeInCameraView(
  target: Vector3,
  camera: Camera,
  size: ViewSize,
  distance: number,
  offsetX: number,
  offsetY: number,
  axes: ViewAxes,
) {
  const perspective = camera as PerspectiveCamera;
  const halfHeight = Math.tan((perspective.fov * Math.PI) / 360) * distance;
  const halfWidth = halfHeight * (size.width / Math.max(size.height, 1));

  camera.getWorldDirection(axes.forward);
  axes.right.setFromMatrixColumn(camera.matrixWorld, 0);
  axes.up.setFromMatrixColumn(camera.matrixWorld, 1);

  target
    .copy(camera.position)
    .addScaledVector(axes.forward, distance)
    .addScaledVector(axes.right, halfWidth * offsetX)
    .addScaledVector(axes.up, halfHeight * offsetY);
}
