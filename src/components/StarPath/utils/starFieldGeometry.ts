import { BufferAttribute, BufferGeometry } from 'three';
import { starBand, starPalette } from '@/components/StarPath/constants';

type Point3 = { x: number; y: number; z: number };
type Color3 = { r: number; g: number; b: number };

/**
 * Builds a point cloud: milky-way band + sparse sphere fill.
 * Собирает облако точек: полоса Млечного Пути + редкая сферическая заливка.
 *
 * @param count Star count. / Число звёзд.
 * @param radius Shell radius. / Радиус оболочки.
 * @param sizeScale Per-layer size multiplier. / Множитель размера слоя.
 */
export function createStarFieldGeometry(count = 14000, radius = 90, sizeScale = 1) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const pixelRatio = Math.max(window.devicePixelRatio || 1, 1);

  for (let i = 0; i < count; i++) {
    const inBand = i < count * starBand.fraction;
    const point = inBand ? bandPoint(radius) : spherePoint(radius);
    const color = pickStarColor();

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

function bandPoint(radius: number): Point3 {
  const angle = Math.random() * Math.PI * 2;
  const spread = (Math.random() - 0.5) * radius * starBand.spread;
  const y = spread;
  const z = Math.sin(angle) * radius;
  const cos = Math.cos(starBand.tilt);
  const sin = Math.sin(starBand.tilt);

  return {
    x: Math.cos(angle) * radius,
    y: y * cos - z * sin,
    z: y * sin + z * cos,
  };
}

function spherePoint(radius: number): Point3 {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const sinPhi = Math.sin(phi);

  return {
    x: radius * sinPhi * Math.cos(theta),
    y: radius * sinPhi * Math.sin(theta),
    z: radius * Math.cos(phi),
  };
}

function pickStarColor(): Color3 {
  const roll = Math.random();
  let cursor = 0;
  let chosen = starPalette[0];

  for (const entry of starPalette) {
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
