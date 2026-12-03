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
