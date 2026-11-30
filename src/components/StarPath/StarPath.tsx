import { starLayers } from '@/components/StarPath/constants';
import { useStarLayer } from '@/components/StarPath/hooks';
import type { StarLayerProps } from '@/components/StarPath/types';

function StarLayer({ layer }: StarLayerProps) {
  const { pointsRef, materialRef, geometry, material } = useStarLayer(layer);

  return (
    <points ref={pointsRef} geometry={geometry} renderOrder={0}>
      <shaderMaterial ref={materialRef} {...material} />
    </points>
  );
}

/**
 * Far parallax layers. Each shell scrolls forever, and nearer shells move faster.
 * Дальние слои параллакса. Каждый слой идёт без конца, ближние быстрее дальних.
 */
export function StarPath() {
  return (
    <>
      {starLayers.map((layer) => (
        <StarLayer key={layer.radius} layer={layer} />
      ))}
    </>
  );
}
