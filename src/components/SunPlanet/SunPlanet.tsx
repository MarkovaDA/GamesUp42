import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { useSunMotion } from '@/components/SunPlanet/hooks';
import {
  coronaMaterial,
  coronaMesh,
  coronaPlane,
  sunSprite,
  sunSpriteMaterial,
} from '@/components/SunPlanet/materials';

function prepareSunTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * The sun grows as the ship approaches, then stays behind after the ship
 * flies through it or past it.
 * Солнце растёт при приближении корабля и остаётся позади после пролёта
 * сквозь него или мимо.
 */
export function SunPlanet() {
  const loadedTexture = useLoader(TextureLoader, '/sun.png?v=2');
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
