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
  /** Angle on the ellipse at the start of the flyby. / Угол на эллипсе в начале пролёта. */
  orbit: number;
  /** Horizontal ellipse diameter in screen fractions. / Горизонтальный диаметр эллипса в долях кадра. */
  orbitDiameter: number;
  /** Vertical diameter as a fraction of the horizontal one. / Вертикальный диаметр как доля горизонтального. */
  orbitFlatten: number;
  /** Outer ring radius in sphere units. 0 means this planet has no rings. / Внешний радиус колец в радиусах сферы. 0 — колец нет. */
  ringOuter: number;
  /** Tilt of the rings in radians. / Наклон колец в радианах. */
  ringTilt: number;
  scale: number;
  seed: number;
  /** Which way the planet walks the ellipse (−1 or +1). / В какую сторону планета идёт по эллипсу (−1 или +1). */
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

/**
 * Camera and ship station used to test a planet disk against the hull.
 * Камера и станция корабля для проверки диска планеты по корпусу.
 */
export type PlanetOverlapView = {
  aspect: number;
  fov: number;
  shipOffsetX: number;
  shipOffsetY: number;
};
