/**
 * Limits a value to the 0..1 range.
 * Ограничивает значение диапазоном 0..1.
 */
export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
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
 * Rate of change of `smoothStep` at `value`. It is 0 at both ends, so motion driven by it starts and stops gently.
 * Скорость изменения `smoothStep` в точке `value`. На обоих концах равна 0, поэтому движение мягко начинается и заканчивается.
 */
export function smoothStepSlope(value: number) {
  const progress = clamp01(value);
  return 6 * progress * (1 - progress);
}
