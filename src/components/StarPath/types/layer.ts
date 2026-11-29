/**
 * One parallax star shell: density, depth, scroll speed, and look.
 * Один параллакс-слой звёзд: плотность, глубина, скорость прокрутки и вид.
 */
export type StarLayerSpec = {
  count: number;
  radius: number;
  speed: number;
  size: number;
  spin: number;
  brightness: number;
};

export type StarLayerProps = {
  layer: StarLayerSpec;
};
