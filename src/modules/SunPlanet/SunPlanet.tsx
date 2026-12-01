import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { useSunMotion } from '@/modules/SunPlanet/hooks';
import {
  coronaMaterial,
  coronaMesh,
  coronaPlane,
  sunSprite,
  sunSpriteMaterial,
} from '@/modules/SunPlanet/materials';

function prepareSunTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * The sun grows on approach. Through: flares, then vanishes.
 * Past: slides aside past the ship and falls behind.
 * Солнце растёт при сближении. Сквозь: вспышка и исчезновение.
 * Мимо: пролетает сбоку мимо корабля и уходит назад.
 */
export function SunPlanet() {
  const loadedTexture = useLoader(
    TextureLoader,
    `${import.meta.env.BASE_URL}sun.png?v=3`,
  );
  const sunTexture = useMemo(() => prepareSunTexture(loadedTexture), [loadedTexture]);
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
