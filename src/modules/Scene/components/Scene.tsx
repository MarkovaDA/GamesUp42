import { Canvas } from '@react-three/fiber';
import '@/modules/Scene/components/Scene.css';

import { Suspense, useEffect, useRef } from 'react';
import { FlightClock } from '@/modules/Scene/components/FlightClock';
import { deployUrl, sceneCamera, sceneGl, sceneLights } from '@/modules/Scene/constants';
import { ControlHints, SpaceShip } from '@/modules/SpaceShip';
import { FlightMotionProvider } from '@/modules/SpaceShip/providers';
import { useShipControls } from '@/modules/SpaceShip/hooks';
import { BlackHole } from '@/modules/BlackHole';
import { RandomPlanet } from '@/modules/RandomPlanet';
import { StarPath } from '@/modules/StarPath/StarPath';
import { SunPlanet } from '@/modules/SunPlanet/SunPlanet';

/**
 * Sky scene with a star path, the sun, planets, a black hole, and a spaceship.
 * The frame takes keyboard focus on its own, so the ship flies without a click.
 * Сцена неба: звёздный путь, солнце, планеты, чёрная дыра и космический корабль.
 * Рамка сама забирает фокус клавиатуры, поэтому корабль летит без клика.
 */
export function Scene() {
  return (
    <FlightMotionProvider>
      <SceneFrame />
    </FlightMotionProvider>
  );
}

function SceneFrame() {
  const frameRef = useRef<HTMLDivElement>(null);
  const controls = useShipControls();

  useEffect(() => {
    const frame = frameRef.current;

    if (!frame) {
      return;
    }

    const focusFrame = () => {
      frame.focus({ preventScroll: true });
    };

    const focusWhenVisible = () => {
      if (!document.hidden) {
        focusFrame();
      }
    };

    focusFrame();
    window.addEventListener('focus', focusFrame);
    document.addEventListener('visibilitychange', focusWhenVisible);

    return () => {
      window.removeEventListener('focus', focusFrame);
      document.removeEventListener('visibilitychange', focusWhenVisible);
    };
  }, []);

  return (
    <div className="scene-frame" ref={frameRef} tabIndex={-1}>
      <ControlHints />
      <a className="scene-deploy" href={deployUrl} tabIndex={-1}>
        {deployUrl}
      </a>
      <Canvas className="scene" camera={sceneCamera} gl={sceneGl}>
        <ambientLight intensity={sceneLights.ambient} />
        <directionalLight
          position={sceneLights.sunPosition}
          intensity={sceneLights.sunIntensity}
        />
        <FlightClock />
        <StarPath />
        <RandomPlanet />
        <BlackHole />
        <Suspense fallback={null}>
          <SunPlanet />
        </Suspense>
        <Suspense fallback={null}>
          <SpaceShip controls={controls} />
        </Suspense>
      </Canvas>
    </div>
  );
}
