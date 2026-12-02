/**
 * Sun framed in the upper-right. Depth stays behind the hull.
 * Through / past still use aim-space (center aim = through), not this screen corner.
 * Солнце в правом верхнем углу кадра. По глубине — за корпусом.
 * Сквозь / мимо по-прежнему в пространстве прицела (центр = сквозь), не по этому углу.
 */
export const sunView = {
  /** Far point — still readable in the upper-right from the first frames. / Дальняя точка — с первых кадров читается в правом верхнем углу. */
  distance: 200,
  /** Near enough to feel big, small enough that a side aim clears the disk. / Близко, чтобы казалось крупным, но с бокового прицела диск можно обойти. */
  nearDistance: 72,
  behindDistance: 900,
  /** Screen fraction −1…1; upper-right corner framing. / Доля экрана −1…1; кадр в правом верхнем углу. */
  offsetX: 0.52,
  offsetY: 0.32,
};

/**
 * Grow on approach. Through: short flare, then the sun vanishes.
 * Past: sun slides aside past the ship and falls behind.
 * Рост при сближении. Сквозь: короткая вспышка, затем солнце исчезает.
 * Мимо: солнце пролетает сбоку мимо корабля и уходит назад.
 */
export const sunApproach = {
  maxScale: 4,
  flareScale: 5.5,
  glow: 0.85,
  /** Leave fraction for the through flare before the sun disappears. / Доля ухода на вспышку до исчезновения солнца. */
  flareSpan: 0.2,
  /** Leave fraction to finish vanishing after the flare. / Доля ухода на полное исчезновение после вспышки. */
  vanishSpan: 0.8,
  /** How far the sun drifts aside by the end of a past pass. / Насколько солнце уходит в сторону к концу пролёта мимо. */
  pastSlide: 1.1,
  /** Leave fraction by which the sun is already far behind. / Доля ухода, к которой солнце уже далеко сзади. */
  pastRecede: 0.42,
};

/**
 * Hit radius in screen-offset units (−1…1).
 * Center aim → through; a clear side aim → past.
 * Радиус попадания в долях экрана (−1…1).
 * Центральный прицел → сквозь; явный боковой прицел → мимо.
 */
export const sunHit = {
  radius: 0.32,
};
