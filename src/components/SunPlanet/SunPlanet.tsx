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
import { spaceShipControl, spaceShipView } from '@/components/SpaceShip/constants';
import { forwardProgress, shipMotion } from '@/components/SpaceShip/motion';
import { SUN_SPIN } from '@/constants/sun';
import { placeInCameraView } from '@/utils/view';

const courseX = spaceShipControl.targetX - spaceShipView.offsetX;
const courseY = spaceShipControl.targetY - spaceShipView.offsetY;
const planetX = spaceShipView.offsetX + courseX * spaceShipControl.passAlong;
const planetY = spaceShipView.offsetY + courseY * spaceShipControl.passAlong;

function prepareSunTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Distant sun on the ship's course. The hull flies straight through it and is not pushed aside.
 * Далёкое солнце на курсе корабля. Корабль летит сквозь него по прямой и не отталкивается.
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
    
    const flown = forwardProgress();
    const run = Math.min(1, flown / shipMotion.shipRun);
    const close = Math.min(1, run * 1.45);

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      sunView.distance + (shipMotion.sunNear - sunView.distance) * close,
      sunView.offsetX + (planetX - sunView.offsetX) * close,
      sunView.offsetY + (planetY - sunView.offsetY) * close,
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
