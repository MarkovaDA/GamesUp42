import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, ShaderMaterial, type Mesh } from 'three';
import { hullBurnFragmentShader, hullBurnVertexShader } from '@/assets/shaders/hullBurnShader';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';
import { sampleHullBurn } from '@/modules/SpaceShip/utils';

/**
 * Fire shell that wraps the hull after it hits the sun or a planet.
 * Огненная оболочка вокруг корпуса после попадания в солнце или планету.
 */
export function HullFire() {
  const flightMotion = useFlightMotion();
  const meshRef = useRef<Mesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uAmount: { value: 0 },
        },
        vertexShader: hullBurnVertexShader,
        fragmentShader: hullBurnFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    const burn = sampleHullBurn(flightMotion.burning ? flightMotion.burn : null);
    mesh.visible = burn.flame > 0.02;
    const pulse = 1 + Math.sin(clock.elapsedTime * 22) * 0.05 * burn.flame;
    const swell = (0.72 + burn.flame * 0.55) * pulse;
    mesh.scale.set(1.45 * swell, 0.82 * swell, 0.9 * swell);
    material.uniforms.uTime.value = clock.elapsedTime;
    material.uniforms.uAmount.value = burn.flame;
  });

  return (
    <mesh ref={meshRef} visible={false} renderOrder={11} material={material}>
      <sphereGeometry args={[5.4, 32, 24]} />
    </mesh>
  );
}
