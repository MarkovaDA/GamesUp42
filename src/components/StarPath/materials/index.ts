import { starFragmentShader } from '@/assets/shaders/starFragmentShader';
import { starVertexShader } from '@/assets/shaders/starVertexShader';

export const starFieldSpin = 0.008;

export const starFieldUniforms = {
  uFly: { value: 0 },
};

export const starFieldMaterial = {
  transparent: true,
  depthWrite: false,
  vertexColors: true,
  uniforms: starFieldUniforms,
  vertexShader: starVertexShader,
  fragmentShader: starFragmentShader,
};
