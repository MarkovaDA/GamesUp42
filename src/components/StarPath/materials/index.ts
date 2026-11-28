import { starFragmentShader } from '@/assets/shaders/starFragmentShader';
import { starVertexShader } from '@/assets/shaders/starVertexShader';
import { type ShaderMaterialParameters, type Vector3 } from 'three';

type StarFieldUniforms = {
  uOffset: { value: Vector3 };
  uSpan: { value: number };
  uBrightness: { value: number };
};

export function createStarFieldMaterial(uniforms: StarFieldUniforms): ShaderMaterialParameters {
  return {
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    uniforms,
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
  };
}
