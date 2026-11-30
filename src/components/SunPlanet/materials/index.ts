import { AdditiveBlending, DoubleSide } from 'three';
import { CORONA_SCALE, SUN_DISK_FRACTION, SUN_SCALE } from '@/components/SunPlanet/constants';
import { coronaFragmentShader } from '@/assets/shaders/coronaFragmentShader';
import { coronaVertexShader } from '@/assets/shaders/coronaVertexShader';

export const coronaMesh = {
  scale: CORONA_SCALE,
  renderOrder: 0,
};

export const coronaPlane = [1, 1] as [number, number];

export const coronaUniforms = {
  uLimb: { value: (SUN_DISK_FRACTION * SUN_SCALE) / CORONA_SCALE },
  uTime: { value: 0 },
  uIntensity: { value: 1 },
};

export const coronaMaterial = {
  transparent: true,
  depthWrite: false,
  depthTest: true,
  side: DoubleSide,
  blending: AdditiveBlending,
  toneMapped: false,
  uniforms: coronaUniforms,
  vertexShader: coronaVertexShader,
  fragmentShader: coronaFragmentShader,
};

export const sunSprite = {
  scale: [SUN_SCALE, SUN_SCALE, 1] as [number, number, number],
  renderOrder: 1,
};

export const sunSpriteMaterial = {
  transparent: true,
  depthWrite: false,
  depthTest: true,
  toneMapped: false,
};
