import { planetFragmentShader } from '@/assets/shaders/planetFragmentShader';
import { planetVertexShader } from '@/assets/shaders/planetVertexShader';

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

export const planetMaterial = {
  transparent: true,
  depthWrite: true,
  depthTest: true,
  toneMapped: false,
  vertexShader: planetVertexShader,
  fragmentShader: planetFragmentShader,
};
