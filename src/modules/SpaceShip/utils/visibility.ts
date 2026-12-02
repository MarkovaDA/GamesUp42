import { smoothStep } from '@/shared/utils/math';

/**
 * Hull opacity over one flight cycle: fades in at the start and fades out at the end.
 * Прозрачность корпуса за цикл полёта: плавно появляется в начале и исчезает в конце.
 */
export function phaseVisibility(phase: number) {
  const edge = 0.07;
  const fade = Math.min(1, phase / edge, (1 - phase) / edge);
  return smoothStep(fade);
}
