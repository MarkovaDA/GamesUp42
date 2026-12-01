export const engineFlameVertexShader = /* glsl */ `
  uniform float uLength;
  uniform float uRadius;
  uniform float uTime;
  varying float vAlong;
  varying float vRadius;
  varying float vAngle;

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
    vAlong = position.y / uLength + 0.5;
    vRadius = length(position.xz) / uRadius;
    vAngle = atan(position.x, position.z);

    float lobe = noise(vec2(vAngle * 2.4, vAlong * 3.2 + uTime * 1.2));
    float rip = noise(vec2(vAngle * 8.0 + 1.3, vAlong * 8.0 - uTime * 2.8));
    // Tears only eat inward, so the tongue never leaves the cone.
    // Разрывы только внутрь, язычок не выходит за конус.
    float eat = (lobe * 0.72 + rip * 0.4) * smoothstep(0.04, 0.4, vAlong);
    float jag = clamp(1.0 - eat, 0.16, 1.0);
    vec3 torn = position;
    torn.xz *= jag;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(torn, 1.0);
  }
`;

export const engineFlameFragmentShader = /* glsl */ `
  uniform float uTime;
  varying float vAlong;
  varying float vRadius;
  varying float vAngle;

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
    float along = clamp(vAlong, 0.0, 1.0);
    float core = smoothstep(0.62, 0.0, vRadius);
    vec3 hot = vec3(1.75, 1.45, 0.45);
    vec3 yellow = vec3(1.6, 0.72, 0.04);
    vec3 orange = vec3(1.45, 0.28, 0.02);
    vec3 red = vec3(1.25, 0.06, 0.015);
    vec3 deep = vec3(0.72, 0.015, 0.01);
    vec3 color = mix(hot, yellow, smoothstep(0.0, 0.22, along));
    color = mix(color, orange, smoothstep(0.16, 0.4, along));
    color = mix(color, red, smoothstep(0.36, 0.68, along));
    color = mix(color, deep, smoothstep(0.62, 1.0, along));
    color = mix(color, vec3(1.8, 1.55, 0.7), core * smoothstep(0.35, 0.0, along));

    float lick = abs(fract(vAngle * 0.95 + along * 1.7 + uTime * 0.2) - 0.5);
    float rip = noise(vec2(vAngle * 7.5 + 1.8, along * 10.0 - uTime * 2.4));
    float gap = mix(0.48, 0.34, smoothstep(0.2, 1.0, along));
    if (lick > gap && rip < 0.55) discard;

    float alpha = mix(0.95, 0.55, smoothstep(0.35, 1.0, along));
    alpha *= mix(0.65, 1.0, core);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;
