export const starVertexShader = /* glsl */ `
  attribute float aSize;
  uniform float uFly;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec3 pos = position;
    float span = 180.0;
    pos.z = mod(pos.z - uFly + span * 0.5, span) - span * 0.5;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aSize;
    gl_Position = projectionMatrix * mvPosition;
  }
`;
