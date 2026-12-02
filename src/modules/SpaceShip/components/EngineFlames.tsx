import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, ConeGeometry, ShaderMaterial, type Group } from 'three';
import {
  engineFlameFragmentShader,
  engineFlameVertexShader,
} from '@/assets/shaders/engineFlameShader';
import { engineFlame } from '@/modules/SpaceShip/constants';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';
import { sampleHullBurn } from '@/modules/SpaceShip/utils';

/**
 * Two drawn exhaust tongues on the blue nozzles. They follow the hull and stretch with thrust.
 * Два нарисованных язычка на голубых соплах. Едут с корпусом и вытягиваются от тяги.
 */
export function EngineFlames() {
  const flightMotion = useFlightMotion();
  const flamesRef = useRef<Array<Group | null>>([]);
  const geometry = useMemo(
    () => new ConeGeometry(engineFlame.radius, engineFlame.length, 40, 1, true),
    [],
  );
  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uLength: { value: engineFlame.length },
          uRadius: { value: engineFlame.radius },
          uTime: { value: 0 },
        },
        vertexShader: engineFlameVertexShader,
        fragmentShader: engineFlameFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    const thrust = flightMotion.thrust;
    const burn = sampleHullBurn(flightMotion.burning ? flightMotion.burn : null);
    const flicker = 0.9 + 0.1 * Math.sin(clock.elapsedTime * 34);
    const length =
      (engineFlame.idleScale + thrust * (engineFlame.boostScale - engineFlame.idleScale)) *
      flicker *
      burn.hull;
    const width = (1 + thrust * 0.22) * Math.max(burn.hull, 0.001);

    for (const flame of flamesRef.current) {
      flame?.scale.set(length, width, width);
    }
  });

  return (
    <>
      {engineFlame.nozzles.map((nozzle, index) => (
        <group
          key={`${nozzle.z}`}
          ref={(node) => {
            flamesRef.current[index] = node;
          }}
          position={[nozzle.x, nozzle.y, nozzle.z]}
        >
          <mesh
            geometry={geometry}
            material={material}
            position={[engineFlame.length / 2, 0, 0]}
            rotation={[0, 0, -Math.PI / 2]}
            renderOrder={12}
          />
        </group>
      ))}
    </>
  );
}
