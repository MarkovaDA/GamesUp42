import { starFragmentShader } from '@/assets/shaders/starFragmentShader';
import { starVertexShader } from '@/assets/shaders/starVertexShader';
import {} from 'three';
export function createStarFieldMaterial(uniforms) {
    return {
        transparent: true,
        depthWrite: false,
        vertexColors: true,
        uniforms,
        vertexShader: starVertexShader,
        fragmentShader: starFragmentShader,
    };
}
