import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { sceneCamera } from '@/components/Scene/constants';
import { accelerate, move, forwardPhase, forwardThrust, forwardVelocity } from '@/components/SpaceShip/motion';

export type ParallaxSample = {
  phase: number;
  thrust: number;
  velocity: number;
};

/**
 * One step of the endless flight. The hull reads `phase`; star layers read the same velocity.
 * Один шаг бесконечного полёта. Корпус читает `phase`, слои звёзд — ту же скорость.
 */
export function useParallaxFlight() {
  const sample = useRef<ParallaxSample>({ phase: 0, thrust: 0, velocity: 0 });

  useFrame(({ camera }, delta) => {
    camera.position.set(sceneCamera.position[0], sceneCamera.position[1], sceneCamera.position[2]);
    move(delta);
    sample.current.phase = forwardPhase();
    sample.current.thrust = forwardThrust();
    sample.current.velocity = forwardVelocity();
  }, -1);

  return sample;
}
