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
  sunApproach,
  sunSprite,
  sunSpriteMaterial,
  sunView,
} from '@/components/SunPlanet/materials';
import { flightMotion } from '@/components/SpaceShip/services';
import { SUN_SPIN } from '@/constants/sun';
import { lerp, smoothStep } from '@/utils/math';
import { placeInCameraView } from '@/utils/view';

function prepareSunTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * The sun holds its corner during approach, then sweeps out of view behind the passing ship.
 * Солнце остаётся в углу при сближении, затем уходит за край кадра позади корабля.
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

    const passage = flightMotion.encounter;
    const approaching = passage < sunApproach.closest;
    const departureProgress = approaching
      ? 0
      : (passage - sunApproach.closest) / (1 - sunApproach.closest);
    const departure = 1 - (1 - departureProgress) ** 3;
    const proximity = approaching
      ? smoothStep(passage / sunApproach.closest)
      : 1 - smoothStep(departureProgress);
    const scale = approaching
      ? 1 + (sunApproach.maxScale - 1) * proximity
      : sunApproach.behindScale +
        (sunApproach.maxScale - sunApproach.behindScale) * proximity;

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      sunView.distance,
      lerp(sunView.offsetX, sunApproach.behindX, departure),
      lerp(sunView.offsetY, sunApproach.behindY, departure),
      {
        forward,
        right,
        up,
      },
    );

    groupRef.current.scale.setScalar(scale);

    coronaUniforms.uTime.value = clock.elapsedTime;
    coronaUniforms.uIntensity.value = 1 + proximity * 0.7;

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
