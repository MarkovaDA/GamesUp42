import { useFrame } from '@react-three/fiber';
import { flightMotion } from '@/components/SpaceShip/services';

/**
 * Advances the shared flight simulation by one step each frame. Renders nothing.
 * Каждый кадр продвигает общую симуляцию полёта на один шаг. Ничего не рисует.
 *
 * Runs with frame priority `-1`, so the ship, the sun, and the stars read
 * the state of the current frame. Render it once, inside the same `<Suspense>`
 * as the ship and the sun, so the flyby does not start before they appear.
 * Работает с приоритетом кадра `-1`, поэтому корабль, солнце и звёзды читают
 * состояние текущего кадра. Подключайте один раз и внутри того же `<Suspense>`,
 * что корабль и солнце, чтобы пролёт не начинался до их появления.
 */
export function FlightSimulation() {
  useFrame((_, delta) => {
    flightMotion.update(delta);
  }, -1);

  return null;
}
