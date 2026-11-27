export const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    float alpha = smoothstep(0.5, 0.2, dist);
    if (alpha < 0.04) {
      discard;
    }
    gl_FragColor = vec4(vColor * 0.72, alpha * 0.88);
  }
`;
