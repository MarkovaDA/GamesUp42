import { useFrame } from '@react-three/fiber';
import { flightMotion } from '@/components/SpaceShip/services';

/**
 * Advances the shared flight simulation by one step each frame.
 * Каждый кадр продвигает общую симуляцию полёта на один шаг.
 *
 * Runs with frame priority `-1`, so the ship, the sun, and the stars read
 * the state of the current frame. Must be called once, inside the react-three-fiber `<Canvas>`.
 * Работает с приоритетом кадра `-1`, поэтому корабль, солнце и звёзды читают
 * состояние текущего кадра. Вызывается один раз, внутри `<Canvas>` из react-three-fiber.
 */
export function useFlightSimulation() {
  useFrame((_, delta) => {
    flightMotion.update(delta);
  }, -1);
}
