import { Canvas } from '@react-three/fiber';
import '@/components/Scene/Scene.css';

import { Suspense } from 'react';
import { sceneCamera, sceneGl, sceneLights } from '@/components/Scene/constants';
import { FlightSimulation } from '@/components/Scene/FlightSimulation';
import { SpaceShip } from '@/components/SpaceShip/SpaceShip';
import { StarPath } from '@/components/StarPath/StarPath';
import { SunPlanet } from '@/components/SunPlanet/SunPlanet';

/**
 * Sky scene with a star path, the sun, and a spaceship.
 * Сцена неба: звёздный путь, солнце и космический корабль.
 */
function Scene() {
  return (
    <div className="scene-frame">
      <Canvas className="scene" camera={sceneCamera} gl={sceneGl}>
        <ambientLight intensity={sceneLights.ambient} />
        <directionalLight
          position={sceneLights.sunPosition}
          intensity={sceneLights.sunIntensity}
        />
        <StarPath />
        <Suspense fallback={null}>
          <FlightSimulation />
          <SunPlanet />
          <SpaceShip />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default Scene;
