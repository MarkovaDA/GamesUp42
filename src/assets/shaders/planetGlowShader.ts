export const planetGlowVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const planetGlowFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uHue;
  uniform float uLimb;
  uniform float uOpacity;
  uniform float uTime;

  vec3 hueColor(float h, float s, float l) {
    vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return l + s * (rgb - 0.5) * (1.0 - abs(2.0 * l - 1.0));
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float outside = d - uLimb;
    float halo = exp(-max(outside, 0.0) * 11.0);
    float onto = smoothstep(uLimb - 0.12, uLimb, d);
    float cover = 1.0 - smoothstep(uLimb, uLimb + 0.22, d);
    float breathe = 0.94 + 0.06 * sin(uTime * 0.7);

    vec3 color = hueColor(uHue, 0.2, 0.66);
    float glow = halo * onto * cover * breathe * uOpacity * 0.22;

    gl_FragColor = vec4(color, glow);
  }
`;
