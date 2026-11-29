export const coronaFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uLimb;
  uniform float uTime;
  uniform float uIntensity;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float outside = d - uLimb;

    float shell = exp(-pow(outside * 22.0, 2.0));
    float halo = exp(-pow(max(outside, 0.0) * 3.1, 2.0));
    float breathe = 0.92 + 0.08 * sin(uTime * 1.35);

    vec3 shellColor = vec3(1.0, 0.98, 0.9);
    vec3 haloColor = vec3(1.0, 0.58, 0.14);
    vec3 color = (shellColor * shell * 1.25 + haloColor * halo * 0.72) * uIntensity;

    float alpha = (shell * 0.9 + halo * 0.42) * breathe * min(uIntensity, 1.35);
    alpha *= smoothstep(uLimb - 0.045, uLimb + 0.01, d);
    alpha *= 1.0 - smoothstep(0.96, 1.0, d);

    gl_FragColor = vec4(color, alpha);
  }
`;
