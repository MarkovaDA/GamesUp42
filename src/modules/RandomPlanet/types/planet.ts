/**
 * One passing planet: when it is nearest, and how it looks.
 * Одна пролетающая планета: момент наибольшего сближения и её вид.
 */
export type PlanetSpec = {
  bands: number;
  hue: number;
  index: number;
  meetAt: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  seed: number;
  /** Screen side the planet leaves toward (−1 left, +1 right). / Куда планета уходит с экрана (−1 влево, +1 вправо). */
  slide: number;
  spin: number;
};

/**
 * One frame of a planet flyby: place, size, and fade.
 * Один кадр пролёта планеты: место, размер и затухание.
 */
export type PlanetSample = {
  distance: number;
  inFrame: boolean;
  offsetX: number;
  offsetY: number;
  opacity: number;
  scale: number;
};

/** One mesh slot. Slot 0 is the nearer planet, slot 1 the one behind it. / Один слот меша. Слот 0 — ближняя планета, слот 1 — следующая. */
export type PlanetBodyProps = {
  slot: number;
};
