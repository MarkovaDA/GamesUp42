/**
 * Where the black hole sits while it approaches.
 * Где стоит чёрная дыра во время сближения.
 */
export const blackHoleView = {
  distance: 200,
  nearDistance: 52,
  offsetX: -0.36,
  offsetY: 0.22,
};

/**
 * Camera-facing portrait size, close to how the sun is framed.
 * Размер портрета лицом к камере, близко к кадру солнца.
 */
export const blackHoleLook = {
  /** World scale at the near point. / Мировой масштаб в ближней точке. */
  baseScale: 22,
  farScale: 0.4,
  /** Portrait plane in local units before group scale. / Плоскость портрета в локальных единицах до масштаба группы. */
  portrait: [1, 1] as [number, number],
  renderOrder: 3,
};

/**
 * Pull zone in screen-offset units (−1…1). Too close → the hull is swallowed.
 * Зона тяги в долях экрана (−1…1). Слишком близко — корпус засасывает.
 */
export const blackHolePull = {
  softRadius: 0.55,
  hardRadius: 0.22,
};
