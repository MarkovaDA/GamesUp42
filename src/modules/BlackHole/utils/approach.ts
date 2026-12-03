import { blackHoleLook, blackHolePull, blackHoleView } from '@/modules/BlackHole/constants';
import type { BlackHoleSample } from '@/modules/BlackHole/types';
import { clamp01, lerp, smoothStep } from '@/shared/utils/math';

/**
 * The hole drifts in from far away as `progress` 0…1.
 * Дыра подходит издалека по `progress` 0…1.
 */
export function sampleBlackHoleApproach(progress: number): BlackHoleSample {
  const t = clamp01(progress);
  const grown = smoothStep(t);
  const near = smoothStep(clamp01((t - 0.55) / 0.45));
  const pull = smoothStep(clamp01((t - 0.4) / 0.4));

  return {
    distance: lerp(blackHoleView.distance, blackHoleView.nearDistance, grown),
    inFrame: t > 0.01,
    offsetX: blackHoleView.offsetX,
    offsetY: blackHoleView.offsetY,
    opacity: lerp(0.7, 1, grown),
    pull: lerp(0, 1, pull) * (blackHolePull.softRadius > 0 ? 1 : 0),
    scale: lerp(
      blackHoleLook.baseScale * blackHoleLook.farScale,
      blackHoleLook.baseScale,
      grown,
    ) * (1 + near * 0.12),
  };
}
