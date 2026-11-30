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
  side: DoubleSide,
  blending: AdditiveBlending,
  toneMapped: false,
  uniforms: coronaUniforms,
  vertexShader: coronaVertexShader,
  fragmentShader: coronaFragmentShader,
};

/** Screen place of the sun — keep in sync with `spaceShipControl.passX` / `passY`. */
export const sunView = {
  distance: 220,
  offsetX: 0.88,
  offsetY: 0.84,
};

/** Grows on approach, then slips behind the ship after the pass. / Растёт при сближении, затем уходит позади корабля после пролёта. */
export const sunApproach = {
  maxScale: 4,
  behindScale: 0.35,
  behindDistance: 560,
  /**
   * Screen place once left behind — down and back, not further ahead into the corner.
   * Место на экране позади — вниз и назад, а не дальше вперёд в угол.
   */
  behindX: 0.55,
  behindY: -0.65,
  glow: 0.7,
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
