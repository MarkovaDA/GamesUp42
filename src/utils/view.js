import {} from 'three';
// вынести в отдельный сервис
export function placeInCameraView(target, camera, size, distance, offsetX, offsetY, axes) {
    const perspective = camera;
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
