import type { Vector3 } from 'three';

/**
 * Uniforms for the star-field shader material.
 * Юниформы шейдерного материала звёздного поля.
 */
export type StarFieldUniforms = {
  uOffset: { value: Vector3 };
  uSpan: { value: number };
  uBrightness: { value: number };
};
