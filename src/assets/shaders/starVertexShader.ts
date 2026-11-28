export const starVertexShader = /* glsl */ `
  attribute float aSize;
  uniform vec3 uOffset;
  uniform float uSpan;
  varying vec3 vColor;

  void main() {
    vColor = color;
    vec3 pos = mod(position + uOffset + uSpan * 0.5, uSpan) - uSpan * 0.5;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float depth = max(-mvPosition.z, 8.0);
    gl_PointSize = clamp(aSize * (42.0 / depth), 0.8, aSize * 2.4);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
