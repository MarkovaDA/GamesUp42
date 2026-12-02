export const planetFragmentShader = /* glsl */ `
  varying vec3 vNormal;
  uniform float uBands;
  uniform float uHue;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uTime;

  vec3 hueColor(float h, float s, float l) {
    vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return l + s * (rgb - 0.5) * (1.0 - abs(2.0 * l - 1.0));
  }

  void main() {
    vec3 normal = normalize(vNormal);
    float latitude = normal.y;
    float drift = uTime * 0.15;
    float bands = 0.5 + 0.5 * sin((latitude * uBands + uSeed * 4.0) * 6.28318);
    float fine = 0.5 + 0.5 * sin((latitude * uBands * 2.3 + drift + uSeed) * 6.28318);
    float spots = sin((normal.x + uSeed) * 11.0) * sin((normal.z - drift) * 8.0);
    float mark = smoothstep(0.35, 0.85, spots * 0.5 + 0.5);

    vec3 base = hueColor(uHue, 0.62, 0.38);
    vec3 stripe = hueColor(fract(uHue + 0.08), 0.48, 0.58);
    vec3 color = mix(base, stripe, bands * 0.75 + fine * 0.25);
    color = mix(color, color * 0.62, mark * 0.55);

    float light = clamp(dot(normal, normalize(vec3(0.35, 0.62, 0.7))), 0.0, 1.0);
    color *= 0.12 + 0.88 * light;

    float rim = pow(1.0 - abs(dot(normal, vec3(0.0, 0.0, 1.0))), 2.4);
    color += hueColor(fract(uHue + 0.5), 0.45, 0.72) * rim * 0.4;

    gl_FragColor = vec4(color, uOpacity);
  }
`;
