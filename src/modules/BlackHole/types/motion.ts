/**
 * One frame of a black-hole approach sample.
 * Один кадр сэмпла сближения с чёрной дырой.
 */
export type BlackHoleSample = {
  distance: number;
  inFrame: boolean;
  offsetX: number;
  offsetY: number;
  opacity: number;
  /** How hard the hole pulls on the hull, 0…1. / Насколько сильно дыра тянет корпус, 0…1. */
  pull: number;
  scale: number;
};

/**
 * One frame of the hull falling into the hole.
 * Один кадр падения корпуса в дыру.
 */
export type ShipSwallowSample = {
  /** Camera distance while the hull is hauled in. / Дистанция камеры, пока корпус затягивает. */
  distance: number;
  /** 0 at the station, 1 on the hole. / 0 на станции, 1 на дыре. */
  draw: number;
  /** Remaining hull opacity. / Оставшаяся непрозрачность корпуса. */
  hull: number;
  offsetX: number;
  offsetY: number;
  /** Uniform size, 1 full to a speck. / Общий размер, от 1 целого до точки. */
  scale: number;
  /** Extra tumble, radians. / Дополнительный кувырок, в радианах. */
  spin: number;
  /** Nose stretch that peaks halfway. / Растяжение носа с пиком на полпути. */
  stretch: number;
};
