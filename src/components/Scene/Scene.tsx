import { Canvas } from '@react-three/fiber';
import '@/components/Scene/Scene.css';

import { Suspense } from 'react';
import { sceneCamera, sceneGl } from '@/components/Scene/constants';
import { SpaceShip } from '@/components/SpaceShip/SpaceShip';
import { launchForward } from '@/components/SpaceShip/motion';
import { StarPath } from '@/components/StarPath/StarPath';
import { SunPlanet } from '@/components/SunPlanet/SunPlanet';

/**
 * Sky scene with a star path, a distant sun, and a spaceship.
 * Сцена неба: звёздный путь, далёкое солнце и космический корабль.
 */
function Scene() {
  return (
    <div className="scene-frame">
      <Canvas className="scene" camera={sceneCamera} gl={sceneGl}>
        <StarPath />
        <Suspense fallback={null}>
          <SunPlanet />
          <SpaceShip />
        </Suspense>
      </Canvas>
      <button className="forward-button" type="button" onClick={launchForward}>
        Вперёд
      </button>
    </div>
  );
}

export default Scene;
