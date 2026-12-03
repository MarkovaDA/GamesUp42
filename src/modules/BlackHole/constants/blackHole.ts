import { sceneScale } from '@/modules/Scene/constants';

/**
 * Where the black hole sits while it approaches.
 * Где стоит чёрная дыра во время сближения.
 */
export const blackHoleView = {
  distance: 200,
  nearDistance: 52,
  offsetX: -0.36,
  offsetY: 0.22,
  /**
   * Seconds after movement starts before the hole begins to enter.
   * Real time, so boost does not bring it sooner.
   * Секунды после начала движения, до того как дыра начинает входить.
   * Идёт по времени, поэтому ускорение не приближает её раньше.
   */
  enterAt: 60,
  /**
   * Seconds from the first glimpse to the near point.
   * Секунды от первого появления до ближней точки.
   */
  span: 17,
};

/**
 * Camera-facing portrait size, close to how the sun is framed.
 * Размер портрета лицом к камере, близко к кадру солнца.
 */
export const blackHoleLook = {
  /** World scale at the near point. / Мировой масштаб в ближней точке. */
  baseScale: 22 * sceneScale,
  farScale: 0.4,
  /** Portrait plane in local units before group scale. / Плоскость портрета в локальных единицах до масштаба группы. */
  portrait: [1, 1] as [number, number],
  /**
   * Radius deep inside the black void, as a fraction of the portrait. 1 is the quad edge.
   * The swallow starts only once the hull is on the black center, not on the glow.
   * Радиус глубоко внутри чёрной пустоты, как доля портрета. 1 — край плоскости.
   * Засасывание начинается, только когда корпус уже на чёрном центре, а не на свечении.
   */
  disk: 0.04,
  renderOrder: 3,
};

/**
 * Gravity well in screen-offset units (−1…1).
 * The ship's station sits inside `softRadius`, so a close hole hauls it in.
 * Колодец в долях экрана (−1…1).
 * Станция корабля внутри `softRadius`, поэтому близкая дыра затягивает его.
 */
export const blackHolePull = {
  softRadius: 0.9,
  hardRadius: 0.22,
  /**
   * Hole approach 0…1 before which the hull stays on its station.
   * Сближение дыры 0…1, до которого корпус остаётся на станции.
   */
  pullFrom: 0.97,
  /** Lean during the tug, radians. / Наклон за время тяги, в радианах. */
  pullSpin: 0.7,
  /** Extra tumble while the hole finishes the swallow, radians. / Дополнительный кувырок, пока дыра досасывает корпус, в радианах. */
  spin: Math.PI * 3,
  /** Peak nose stretch halfway through the fall. / Пиковое растяжение носа на полпути падения. */
  stretch: 0.85,
  /** Sideways arc at mid-fall, in screen offsets. / Боковая дуга в середине падения, в долях экрана. */
  orbit: 0.2,
  /** Share of the hole's distance the hull flies toward. / Доля дистанции дыры, на которую уходит корпус. */
  depth: 0.42,
  /**
   * Seconds the whole hull stays on the black center before the swallow.
   * Секунды, которые целый корпус стоит на чёрном центре до засасывания.
   */
  swallowHold: 1.15,
};
