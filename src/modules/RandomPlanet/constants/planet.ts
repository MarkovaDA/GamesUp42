/**
 * Where a planet sits in the frame while it flies by.
 * Lead and trail are distances along `flightMotion.progress`.
 * Где планета стоит в кадре во время пролёта.
 * Lead и trail — отрезки пути `flightMotion.progress`.
 */
export const planetView = {
  distance: 220,
  nearDistance: 56,
  behindDistance: 700,
  /** Progress before the planet is nearest. / Путь до момента наибольшего сближения. */
  lead: 0.36,
  /** Progress after the planet is nearest. / Путь после момента наибольшего сближения. */
  trail: 0.22,
};

/**
 * Planets start after the sun pass and then repeat along the flight.
 * Spacing is longer than the flyby, so the sky stays empty between planets.
 * Планеты начинаются после пролёта солнца и дальше повторяются по пути.
 * Шаг длиннее пролёта, поэтому между планетами небо пустое.
 */
export const planetSchedule = {
  /** Gap after the sun encounter before the first planet is nearest. / Зазор после встречи с солнцем до ближайшей точки первой планеты. */
  firstGap: 1,
  spacing: 1.6,
};

/**
 * Look of a generated planet. Scale is the world size at the near point.
 * Вид сгенерированной планеты. Scale — мировой размер в ближайшей точке.
 */
export const planetLook = {
  baseScale: 6.8,
  behindScale: 0.7,
  fadeIn: 0.14,
  fadeOut: 0.2,
  /** Size at the far point, as a fraction of the near scale. / Размер в дальней точке как доля ближнего масштаба. */
  farScale: 0.42,
  maxBands: 7,
  maxHue: 0.92,
  maxScale: 2.35,
  maxSpin: 0.35,
  minBands: 3,
  minHue: 0.02,
  minScale: 0.45,
  /**
   * Screen fraction −1…1. Reaches the corners and still includes the middle.
   * Доля экрана −1…1. Достаёт до углов и при этом включает середину.
   */
  offsetX: 0.92,
  offsetY: 0.86,
  /** How far the planet drifts aside by the end of the pass. / Насколько планета уходит в сторону к концу пролёта. */
  pastSlide: 0.42,
};

/** Sphere radius 1; the mesh scale comes from the flyby sample. / Радиус сферы 1; масштаб меша берётся из сэмпла пролёта. */
export const planetSphere = [1, 64, 48] as [number, number, number];

/** Simultaneous planets. Slot 0 is the current one, slot 1 the next. / Одновременные планеты. Слот 0 — текущая, слот 1 — следующая. */
export const planetSlots = [0, 1] as const;
