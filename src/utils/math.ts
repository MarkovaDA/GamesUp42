/**
 * Limits a value to the 0..1 range.
 * Ограничивает значение диапазоном 0..1.
 */
export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Limits a value to the −1…1 range.
 * Ограничивает значение диапазоном −1…1.
 */
export function clampUnit(value: number) {
  return Math.min(1, Math.max(-1, value));
}

/**
 * Wraps `value` into `[0, span)` (works for negatives too).
 * Заворачивает `value` в `[0, span)` (включая отрицательные).
 */
export function wrap(value: number, span: number) {
  const next = value % span;
  return next < 0 ? next + span : next;
}

/**
 * Linear interpolation between two values.
 * Линейная интерполяция между двумя значениями.
 *
 * @param from Value at `progress = 0`. / Значение при `progress = 0`.
 * @param to Value at `progress = 1`. / Значение при `progress = 1`.
 * @param progress Usually from 0 to 1; not clamped. / Обычно от 0 до 1, не ограничивается.
 */
export function lerp(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

/**
 * Smooth S-curve easing: starts and ends with zero speed. Input is clamped to 0..1.
 * Плавная S-кривая: движение мягко начинается и мягко заканчивается. Вход ограничивается 0..1.
 *
 * @param value Raw progress. / Исходный прогресс.
 * @returns Eased progress from 0 to 1. / Сглаженный прогресс от 0 до 1.
 */
export function smoothStep(value: number) {
  const progress = clamp01(value);
  return progress * progress * (3 - 2 * progress);
}

/**
 * Rate of change of `smoothStep` at `value`. It is 0 at both ends.
 * Скорость изменения `smoothStep` в точке `value`. На обоих концах равна 0.
 */
export function smoothStepSlope(value: number) {
  const progress = clamp01(value);
  return 6 * progress * (1 - progress);
}
