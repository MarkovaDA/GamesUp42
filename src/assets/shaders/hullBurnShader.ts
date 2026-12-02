export const hullBurnVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mvPosition.xyz);
    vLocal = position;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const hullBurnFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmount;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 1.35);
    float n = noise(vec2(vLocal.x * 0.55 + uTime * 1.4, vLocal.y * 0.8 - uTime * 2.2));
    float lick = smoothstep(0.25, 0.85, n);
    float alpha = (0.22 + 0.78 * fres) * (0.4 + 0.6 * lick) * uAmount;
    vec3 hot = vec3(1.75, 1.4, 0.5);
    vec3 flame = vec3(1.5, 0.26, 0.02);
    vec3 color = mix(flame, hot, fres);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;
