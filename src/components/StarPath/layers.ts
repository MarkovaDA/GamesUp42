export type StarLayerSpec = {
  count: number;
  radius: number;
  speed: number;
  size: number;
  lateral: number;
  spin: number;
  brightness: number;
};

/**
 * Far shells crawl, near shells rush. The speed gap is the parallax.
 * Дальние оболочки ползут, ближние несутся. Разница скоростей — это параллакс.
 */
export const starLayers: StarLayerSpec[] = [
  { count: 8000, radius: 120, speed: 0.22, size: 0.65, lateral: 0.04, spin: 0.003, brightness: 0.48 },
  { count: 5000, radius: 70, speed: 0.58, size: 1, lateral: 0.14, spin: 0.007, brightness: 0.72 },
  { count: 1600, radius: 38, speed: 1.12, size: 1.5, lateral: 0.28, spin: 0.011, brightness: 1 },
];
