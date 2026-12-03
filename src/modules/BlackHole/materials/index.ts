import {
  blackHoleFragmentShader,
  blackHoleVertexShader,
} from '@/assets/shaders/blackHoleShader';

export function createBlackHoleUniforms() {
  return {
    uOpacity: { value: 1 },
    uTime: { value: 0 },
  };
}

/**
 * Normal blending so the event horizon stays black (additive cannot paint black).
 * Обычный blending, чтобы горизонт событий оставался чёрным (additive чёрный не рисует).
 */
export const blackHoleMaterial = {
  transparent: true,
  depthWrite: false,
  depthTest: true,
  toneMapped: false,
  vertexShader: blackHoleVertexShader,
  fragmentShader: blackHoleFragmentShader,
};
