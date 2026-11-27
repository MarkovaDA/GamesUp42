import { starFragmentShader } from '@/assets/shaders/starFragmentShader';
import { starVertexShader } from '@/assets/shaders/starVertexShader';

export const starFieldSpin = 0.008;

export const starFieldMaterial = {
  transparent: true,
  depthWrite: false,
  vertexColors: true,
  vertexShader: starVertexShader,
  fragmentShader: starFragmentShader,
};
