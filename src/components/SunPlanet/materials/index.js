import { AdditiveBlending, DoubleSide } from 'three';
import { CORONA_SCALE, SUN_DISK_FRACTION, SUN_SCALE } from '@/constants/sun';
import { coronaFragmentShader } from '@/assets/shaders/coronaFragmentShader';
import { coronaVertexShader } from '@/assets/shaders/coronaVertexShader';
export const coronaMesh = {
    scale: CORONA_SCALE,
    renderOrder: 0,
};
export const coronaPlane = [1, 1];
export const coronaUniforms = {
    uLimb: { value: (SUN_DISK_FRACTION * SUN_SCALE) / CORONA_SCALE },
    uTime: { value: 0 },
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
/** The sun starts in the far corner, passes beside the ship, then falls behind. */
export const sunPass = {
    span: 0.85,
    near: 0.58,
    nearDistance: 42,
    nearX: 0.56,
    nearY: 0.16,
    leaveDistance: 190,
    leaveX: -1.08,
    leaveY: -0.62,
};
export const sunSprite = {
    scale: [SUN_SCALE, SUN_SCALE, 1],
    renderOrder: 1,
};
export const sunSpriteMaterial = {
    transparent: true,
    depthWrite: false,
    toneMapped: false,
};
