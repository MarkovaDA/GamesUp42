export const planetRingVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const planetRingFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uExtent;
  uniform float uHue;
  uniform float uInner;
  uniform float uOpacity;
  uniform float uOuter;
  uniform float uSeed;

  vec3 hueColor(float h, float s, float l) {
    vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return l + s * (rgb - 0.5) * (1.0 - abs(2.0 * l - 1.0));
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float radius = length(p) * uExtent;
    float band = 0.62 + 0.38 * sin(radius * 22.0 + uSeed * 8.0);
    float gap = smoothstep(0.28, 0.62, fract(radius * 2.6 + uSeed));
    float inner = smoothstep(uInner - 0.04, uInner + 0.06, radius);
    float outer = 1.0 - smoothstep(uOuter - 0.12, uOuter + 0.02, radius);
    vec3 dust = hueColor(uHue, 0.18, 0.72);
    vec3 pale = hueColor(fract(uHue + 0.06), 0.1, 0.86);
    vec3 color = mix(dust, pale, band);
    float alpha = inner * outer * (0.28 + 0.34 * band) * (0.45 + 0.55 * gap) * uOpacity;

    gl_FragColor = vec4(color, alpha);
  }
`;
