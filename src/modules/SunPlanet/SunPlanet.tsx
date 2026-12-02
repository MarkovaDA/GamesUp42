import { useTexture } from '@/shared/hooks/useTexture';
import { SUN_TEXTURE_URL } from '@/modules/SunPlanet/constants';
import { useSunMotion } from '@/modules/SunPlanet/hooks';
import {
  coronaMaterial,
  coronaMesh,
  coronaPlane,
  sunSprite,
  sunSpriteMaterial,
} from '@/modules/SunPlanet/materials';

/**
 * The sun grows on approach. Through: flares, then vanishes.
 * Past: slides aside past the ship and falls behind.
 * Солнце растёт при сближении. Сквозь: вспышка и исчезновение.
 * Мимо: пролетает сбоку мимо корабля и уходит назад.
 */
export function SunPlanet() {
  const sunTexture = useTexture(SUN_TEXTURE_URL);
  const { groupRef, coronaRef, sunMaterialRef } = useSunMotion();

  return (
    <group ref={groupRef}>
      <mesh ref={coronaRef} {...coronaMesh}>
        <planeGeometry args={coronaPlane} />
        <shaderMaterial {...coronaMaterial} />
      </mesh>
      <sprite {...sunSprite}>
        <spriteMaterial ref={sunMaterialRef} map={sunTexture} {...sunSpriteMaterial} />
      </sprite>
    </group>
  );
}
