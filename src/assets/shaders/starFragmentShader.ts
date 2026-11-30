export const starFragmentShader = /* glsl */ `
  uniform float uBrightness;
  varying vec3 vColor;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    float alpha = smoothstep(0.5, 0.2, dist);
    if (alpha < 0.04) {
      discard;
    }

    gl_FragColor = vec4(vColor * uBrightness, alpha * 0.88);
  }
`;
