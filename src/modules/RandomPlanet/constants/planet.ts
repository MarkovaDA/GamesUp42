import { sceneScale } from '@/modules/Scene/constants';

/**
 * Where a planet sits in the frame while it flies by.
 * Lead and trail are distances along `flightMotion.progress`.
 * Где планета стоит в кадре во время пролёта.
 * Lead и trail — отрезки пути `flightMotion.progress`.
 */
export const planetView = {
  /** Far point, past the sun, so the planet starts as a speck. / Дальняя точка, дальше солнца, чтобы планета начиналась точкой. */
  distance: 480,
  nearDistance: 56,
  /** How far the planet drifts back after the ship reaches it. / Как далеко планета отходит назад, когда корабль её достиг. */
  departDistance: 84,
  /** Progress before the planet is nearest. Long enough to come in like the sun. / Путь до наибольшего сближения. Достаточно длинный, чтобы подойти как солнце. */
  lead: 1.05,
  /** Progress span of the retreat curve. The clock plays it over `retreatDuration`. / Длина кривой отхода. Часы проигрывают её за `retreatDuration`. */
  trail: 0.22,
};

/**
 * Planets start after the sun pass and then repeat along the flight.
 * Spacing is longer than the flyby and the retreat, so the sky stays empty between planets.
 * Планеты начинаются после пролёта солнца и дальше повторяются по пути.
 * Шаг длиннее пролёта и отхода, поэтому между планетами небо пустое.
 */
export const planetSchedule = {
  /** Gap after the sun encounter before the first planet is nearest. / Зазор после встречи с солнцем до ближайшей точки первой планеты. */
  firstGap: 2.2,
  /** Longer step → fewer planets along the flight. / Больше шаг — реже планеты по пути. */
  spacing: 4.2,
};

/**
 * Look of a generated planet. Scale is the world size at the near point.
 * Вид сгенерированной планеты. Scale — мировой размер в ближайшей точке.
 */
export const planetLook = {
  baseScale: 6.8 * sceneScale,
  /** Fraction of the closing stretch spent fading in, while the planet is still a speck. / Доля сближения на появление, пока планета ещё точка. */
  fadeIn: 0.1,
  /** Seconds the planet spends drifting back and fading after the ship reaches it. / Секунды, за которые планета отходит назад и гаснет, когда корабль её достиг. */
  retreatDuration: 0.9,
  /** Size at the far point, as a fraction of the near scale. Small enough to read as a speck. / Размер в дальней точке как доля ближнего масштаба. Достаточно мелкий, чтобы читаться точкой. */
  farScale: 0.08,
  /** Fraction of the flyby over which the orbit widens from the planet's place. / Доля пролёта, за которую орбита раскрывается от места планеты. */
  arrive: 0.9,
  maxBands: 7,
  maxHue: 0.92,
  maxScale: 2.35,
  /** Fastest axial spin, radians per second. Slow, close to the sun. / Самое быстрое вращение вокруг оси, радианы в секунду. Медленное, близко к солнцу. */
  maxSpin: 0.16,
  /** Slowest axial spin. Every planet turns. / Самое медленное вращение вокруг оси. Вращается каждая планета. */
  minSpin: 0.08,
  minBands: 3,
  minHue: 0.02,
  minScale: 0.45,
  /**
   * Screen fraction −1…1. Reaches the corners and still includes the middle.
   * Доля экрана −1…1. Достаёт до углов и при этом включает середину.
   */
  offsetX: 0.92,
  offsetY: 0.86,
};

/**
 * When a close planet disk covers the hull, the ship burns.
 * Когда близкий диск планеты накрывает корпус, корабль сгорает.
 */
export const planetHit = {
  /** Multiple of the near distance; farther disks do not count as a hit. / Кратность ближней дистанции; более дальние диски не считаются ударом. */
  nearSpan: 1.35,
  /** Hull radius as a fraction of half the screen height. / Радиус корпуса как доля половины высоты кадра. */
  shipRadius: 0.16,
};

/**
 * Ellipse each planet travels during its flyby. The center is that planet's place in the frame.
 * Эллипс, по которому планета идёт во время пролёта. Центр — её место в кадре.
 */
export const planetOrbit = {
  /** Shortest ellipse diameter, in screen fractions. / Наименьший диаметр эллипса в долях кадра. */
  minDiameter: 0.16,
  /** Longest ellipse diameter, in screen fractions. / Наибольший диаметр эллипса в долях кадра. */
  maxDiameter: 0.78,
  /** Shortest vertical diameter as a fraction of the horizontal one. / Наименьшая вертикаль как доля горизонтали. */
  minFlatten: 0.4,
  /** Tallest vertical diameter as a fraction of the horizontal one. / Наибольшая вертикаль как доля горизонтали. */
  maxFlatten: 1,
  /** How many times the planet walks its ellipse during one flyby. / Сколько раз планета проходит свой эллипс за один пролёт. */
  turns: 1,
};

/** Sphere radius 1; the mesh scale comes from the flyby sample. / Радиус сферы 1; масштаб меша берётся из сэмпла пролёта. */
export const planetSphere = [1, 64, 48] as [number, number, number];

/**
 * Soft glow around a generated planet. The sphere radius is 1, so the plane is a little wider than the disk.
 * Мягкое свечение вокруг сгенерированной планеты. Радиус сферы 1, поэтому плоскость чуть шире диска.
 */
export const planetGlow = {
  /** Width of the glow plane, in sphere radii. / Ширина плоскости свечения в радиусах сферы. */
  size: 2.5,
  /** Draws with the planet, before the ship. / Рисуется вместе с планетой, раньше корабля. */
  renderOrder: 2,
  /** Local shift toward the camera so the body does not cover the glow. / Сдвиг к камере, чтобы корпус не закрывал свечение. */
  lift: 0.04,
};

/**
 * Flat dusty rings around some planets. Radii are in sphere units, so 1 is the surface.
 * Плоские пылевые кольца у части планет. Радиусы в радиусах сферы, 1 — поверхность.
 */
export const planetRing = {
  /** Share of planets that receive rings. / Доля планет, у которых есть кольца. */
  chance: 0.36,
  /** Inner edge, just clear of the surface. / Внутренний край, чуть дальше поверхности. */
  inner: 1.28,
  minOuter: 1.75,
  maxOuter: 2.2,
  /** Tilt in radians, steep enough to read as a ring. / Наклон в радианах, достаточно крутой, чтобы кольцо читалось. */
  minTilt: 0.55,
  maxTilt: 1.15,
  /** Width of the ring plane, in sphere radii. / Ширина плоскости кольца в радиусах сферы. */
  size: 4.8,
  renderOrder: 1,
};

/** Simultaneous planets. Slot 0 is the current one, slot 1 the next. / Одновременные планеты. Слот 0 — текущая, слот 1 — следующая. */
export const planetSlots = [0, 1] as const;
