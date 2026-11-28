import { BufferAttribute, BufferGeometry } from 'three';
import { BAND_FRACTION, BAND_SPREAD, BAND_TILT, STAR_PALETTE } from '@/constants/starfield';
// вынести в отдельный сервис 
export function createStarfieldGeometry(count = 14000, radius = 90, sizeScale = 1) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const pixelRatio = Math.max(window.devicePixelRatio || 1, 1);
    for (let i = 0; i < count; i++) {
        const inBand = i < count * BAND_FRACTION;
        const point = inBand ? bandPoint(radius) : spherePoint(radius);
        const color = starColor();
        positions[i * 3] = point.x;
        positions[i * 3 + 1] = point.y;
        positions[i * 3 + 2] = point.z;
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
        sizes[i] = starSize() * sizeScale * pixelRatio;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
    return geometry;
}
function bandPoint(radius) {
    const angle = Math.random() * Math.PI * 2;
    const spread = (Math.random() - 0.5) * radius * BAND_SPREAD;
    const y = spread;
    const z = Math.sin(angle) * radius;
    const cos = Math.cos(BAND_TILT);
    const sin = Math.sin(BAND_TILT);
    return {
        x: Math.cos(angle) * radius,
        y: y * cos - z * sin,
        z: y * sin + z * cos,
    };
}
function spherePoint(radius) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const sinPhi = Math.sin(phi);
    return {
        x: radius * sinPhi * Math.cos(theta),
        y: radius * sinPhi * Math.sin(theta),
        z: radius * Math.cos(phi),
    };
}
function starColor() {
    const roll = Math.random();
    let cursor = 0;
    let chosen = STAR_PALETTE[0];
    for (const entry of STAR_PALETTE) {
        cursor += entry[0];
        if (roll <= cursor) {
            chosen = entry;
            break;
        }
    }
    return { r: chosen[1], g: chosen[2], b: chosen[3] };
}
function starSize() {
    const bright = Math.random() > 0.97;
    return bright ? 3.2 + Math.random() * 1.4 : 1.8 + Math.random() * 1.1;
}
