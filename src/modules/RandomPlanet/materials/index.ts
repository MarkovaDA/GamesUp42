import { AdditiveBlending, DoubleSide } from 'three';
import { planetFragmentShader } from '@/assets/shaders/planetFragmentShader';
import { planetGlowFragmentShader, planetGlowVertexShader } from '@/assets/shaders/planetGlowShader';
import { planetRingFragmentShader, planetRingVertexShader } from '@/assets/shaders/planetRingShader';
import { planetVertexShader } from '@/assets/shaders/planetVertexShader';
import { planetGlow, planetRing } from '@/modules/RandomPlanet/constants';

/**
 * Fresh uniforms for one planet mesh. Two planets must not share this object.
 * Свои uniforms для одного меша планеты. Две планеты не должны делить этот объект.
 */
export function createPlanetUniforms() {
  return {
    uBands: { value: 4 },
    uHue: { value: 0.1 },
    uOpacity: { value: 0 },
    uSeed: { value: 0 },
    uTime: { value: 0 },
  };
}

/** Sphere radius is 1, so the limb sits at 2 / plane size in the halo's UV disk. / Радиус сферы 1, поэтому край диска — 2 / размер плоскости в UV ореола. */
export function createPlanetGlowUniforms() {
  return {
    uHue: { value: 0.1 },
    uLimb: { value: 2 / planetGlow.size },
    uOpacity: { value: 0 },
    uTime: { value: 0 },
  };
}

export const planetMaterial = {
  transparent: true,
  depthWrite: true,
  depthTest: true,
  toneMapped: false,
  vertexShader: planetVertexShader,
  fragmentShader: planetFragmentShader,
};

export function createPlanetRingUniforms() {
  return {
    uExtent: { value: planetRing.size / 2 },
    uHue: { value: 0.1 },
    uInner: { value: planetRing.inner },
    uOpacity: { value: 0 },
    uOuter: { value: planetRing.maxOuter },
    uSeed: { value: 0 },
  };
}

export const planetRingMaterial = {
  transparent: true,
  depthWrite: false,
  depthTest: true,
  side: DoubleSide,
  toneMapped: false,
  vertexShader: planetRingVertexShader,
  fragmentShader: planetRingFragmentShader,
};

export const planetGlowMaterial = {
  transparent: true,
  depthWrite: false,
  depthTest: true,
  blending: AdditiveBlending,
  toneMapped: false,
  vertexShader: planetGlowVertexShader,
  fragmentShader: planetGlowFragmentShader,
};
