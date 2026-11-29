import { starFragmentShader } from '@/assets/shaders/starFragmentShader';
import { starVertexShader } from '@/assets/shaders/starVertexShader';
import type { StarFieldUniforms } from '@/components/StarPath/types';
import type { ShaderMaterialParameters } from 'three';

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
