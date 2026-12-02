import type { HullBurnSample } from '@/modules/SpaceShip/types';
import { clamp01, smoothStep } from '@/shared/utils/math';

const intact: HullBurnSample = { heat: 0, hull: 1, flame: 0 };

/**
 * How the hull burns after it hits the sun. `progress` 0 is the impact, 1 is ash.
 * Pass `null` while the ship has not hit the sun.
 * Как корпус сгорает после попадания в солнце. `progress` 0 — удар, 1 — пепел.
 * Пока корабль не попал в солнце, передавайте `null`.
 */
export function sampleHullBurn(progress: number | null): HullBurnSample {
  if (progress == null) {
    return intact;
  }

  const t = clamp01(progress);
  const heat = smoothStep(clamp01((t + 0.08) / 0.16)) * (1 - smoothStep(clamp01((t - 0.62) / 0.38)));
  const hull = 1 - smoothStep(clamp01((t - 0.12) / 0.48));
  const flame =
    smoothStep(clamp01((t + 0.05) / 0.08)) * (1 - smoothStep(clamp01((t - 0.42) / 0.5)));

  return { heat, hull, flame };
}
