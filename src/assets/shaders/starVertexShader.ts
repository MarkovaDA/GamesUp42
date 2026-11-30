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
    // Hard cap: a close bright star stays a thin point.
    // Жёсткий потолок: близкая яркая звезда остаётся тонкой точкой.
    float diameter = aSize * (26.0 / depth);
    gl_PointSize = clamp(diameter, 0.45, 3.2);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
