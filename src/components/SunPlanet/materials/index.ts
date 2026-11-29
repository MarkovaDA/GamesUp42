import { AdditiveBlending, DoubleSide } from 'three';
import { CORONA_SCALE, SUN_DISK_FRACTION, SUN_SCALE } from '@/constants/sun';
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
  side: DoubleSide,
  blending: AdditiveBlending,
  toneMapped: false,
  uniforms: coronaUniforms,
  vertexShader: coronaVertexShader,
  fragmentShader: coronaFragmentShader,
};

export const sunView = {
  distance: 220,
  offsetX: 0.88,
  offsetY: 0.84,
};

export const sunApproach = {
  closest: 0.72,
  maxScale: 4.4,
  behindScale: 0.55,
  behindX: 1.45,
  behindY: 1.2,
};

export const sunSprite = {
  scale: [SUN_SCALE, SUN_SCALE, 1] as [number, number, number],
  renderOrder: 1,
};

export const sunSpriteMaterial = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
};
