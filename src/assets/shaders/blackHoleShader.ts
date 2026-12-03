export const blackHoleVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Monochrome vortex black hole — matches the ink/smoke spiral reference:
 * black void in the center, bright hair-like arms spinning inward.
 * Чёрно-белая воронка — как референс с чернильно-дымными спиралями:
 * чёрная пустота в центре, яркие тонкие рукава, закрученные внутрь.
 */
export const blackHoleFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uOpacity;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.05 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float angle = atan(p.y, p.x);

    float frame = 1.0 - smoothstep(0.9, 1.0, r);
    // Hard black void in the middle.
    // Плотная чёрная пустота в середине.
    float horizon = 1.0 - smoothstep(0.16, 0.22, r);

    // Spiral domain: arms wind inward over time.
    // Спиральная область: рукава закручиваются внутрь со временем.
    float spin = uTime * 0.55;
    float logR = log(max(r, 0.08));
    float spiral = angle * 2.2 - logR * 5.5 - spin;

    // Stretch noise along the spiral so it reads as hair / smoke threads.
    // Тянем шум вдоль спирали, чтобы читались нити / дым.
    vec2 flow = vec2(cos(spiral), sin(spiral));
    vec2 polar = vec2(angle * 1.1 - spin * 0.35, logR * 3.4);
    float threads = fbm(polar * 2.4 + flow * 0.8);
    float fine = fbm(polar * 6.0 - flow * 1.4 + uTime * 0.15);
    float marble = fbm(polar * 1.2 + vec2(threads * 2.0, fine));

    // Bright denser near the rim of the void, thinner farther out.
    // Ярче и плотнее у края пустоты, тоньше дальше.
    float funnel = smoothstep(0.95, 0.22, r);
    float rim = exp(-pow((r - 0.24) / 0.07, 2.0));
    float body = pow(funnel, 1.35);
    float wisps = smoothstep(0.28, 0.72, threads) * 0.65
      + smoothstep(0.45, 0.85, fine) * 0.45
      + marble * 0.25;
    wisps *= body;
    wisps += rim * (0.55 + 0.45 * threads);

    // Outer smoke breaks into soft eddies.
    // Внешний дым распадается на мягкие завитки.
    float outer = smoothstep(0.35, 0.95, r);
    wisps += outer * smoothstep(0.55, 0.9, marble) * 0.2 * funnel;

    float shade = clamp(wisps, 0.0, 1.0);
    // Monochrome like the reference.
    // Монохром, как на референсе.
    vec3 color = vec3(shade);
    color *= 1.0 - horizon;

    float alpha = max(shade * 0.95, horizon) * frame * uOpacity;
    alpha = clamp(alpha, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`;
