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
  sunPass,
  sunSprite,
  sunSpriteMaterial,
  sunView,
} from '@/components/SunPlanet/materials';
import { forwardProgress } from '@/components/SpaceShip/motion';
import { SUN_SPIN } from '@/constants/sun';
import { placeInCameraView } from '@/utils/view';

function prepareSunTexture(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function lerp(from: number, to: number, t: number) {
  return from + (to - from) * t;
}

/** Far corner, then a close pass beside the hull, then away behind it. */
function placeAlongPass(t: number) {
  if (t < sunPass.near) {
    const along = smooth(t / sunPass.near);
    return {
      distance: lerp(sunView.distance, sunPass.nearDistance, along),
      x: lerp(sunView.offsetX, sunPass.nearX, along),
      y: lerp(sunView.offsetY, sunPass.nearY, along),
    };
  }

  const along = smooth((t - sunPass.near) / (1 - sunPass.near));
  return {
    distance: lerp(sunPass.nearDistance, sunPass.leaveDistance, along),
    x: lerp(sunPass.nearX, sunPass.leaveX, along),
    y: lerp(sunPass.nearY, sunPass.leaveY, along),
  };
}

/**
 * The ship cruises past the sun: it grows out of the far corner, slides by the hull, and falls behind.
 * Корабль пролетает мимо солнца: оно вырастает из дальнего угла, проходит сбоку и остаётся позади.
 */
export function SunPlanet() {
  const loadedTexture = useLoader(TextureLoader, '/sun.png?v=2');
  const sunTexture = useMemo(() => prepareSunTexture(loadedTexture), [loadedTexture]);
  const groupRef = useRef<Group>(null);
  const coronaRef = useRef<Mesh>(null);
  const sunMaterialRef = useRef<SpriteMaterial>(null);
  const passStart = useRef<number | null>(null);
  const forward = useMemo(() => new Vector3(), []);
  const right = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size, clock }) => {
    if (!groupRef.current) {
      return;
    }

    const flown = forwardProgress();
    if (passStart.current === null) {
      passStart.current = flown;
    }
    const pass = Math.min(1, Math.max(0, (flown - passStart.current) / sunPass.span));
    const place = placeAlongPass(pass);

    placeInCameraView(
      groupRef.current.position,
      camera,
      size,
      place.distance,
      place.x,
      place.y,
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
