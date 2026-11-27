import { useFrame, useLoader } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Group,
  type Mesh,
  type SpriteMaterial,
  type Texture,
} from 'three';
import {
  coronaMaterial,
  coronaMesh,
  coronaPlane,
  coronaUniforms,
  sunSprite,
  sunSpriteMaterial,
  sunView,
} from '@/components/SunPlanet/materials';
import { forwardProgress, shipMotion } from '@/components/SpaceShip/motion';
import { SUN_SPIN } from '@/constants/sun';
import { placeInCameraView } from '@/utils/view';

function prepareSunTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Distant sun in the upper-right. While the ship flies, the sun comes toward the camera and settles in front of it.
 * Далёкое солнце в правом верхнем углу. Пока корабль летит, солнце идёт навстречу и останавливается перед камерой.
 */
export function SunPlanet() {
  const loadedTexture = useLoader(TextureLoader, '/sun.png?v=2');
  const sunTexture = useMemo(() => prepareSunTexture(loadedTexture), [loadedTexture]);
  const groupRef = useRef<Group>(null);
  const coronaRef = useRef<Mesh>(null);
  const sunMaterialRef = useRef<SpriteMaterial>(null);
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size, clock }) => {
    if (!groupRef.current) {
      return;
    }
    
    const meet = 1 - Math.exp(-forwardProgress() * shipMotion.sunMeet);
    const pull = meet * shipMotion.sunCenter;

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      sunView.distance + (shipMotion.sunNear - sunView.distance) * meet,
      sunView.offsetX * (1 - pull),
      sunView.offsetY * (1 - pull),
      {
        forward,
        right,
        up,
      },
    );

    coronaUniforms.uTime.value = clock.elapsedTime;

    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion);
    }

    if (sunMaterialRef.current) {
      sunMaterialRef.current.rotation = clock.elapsedTime * SUN_SPIN;
    }
  });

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
