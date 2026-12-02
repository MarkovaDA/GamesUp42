import { useFrame } from '@react-three/fiber';
import { useFlightMotion } from '@/modules/SpaceShip/hooks/FlightMotionProvider';

/**
 * Advances the shared flight simulation by one step each frame.
 * Scene-owned clock so the ship is not responsible for ticking the world.
 * Каждый кадр продвигает общую симуляцию полёта на один шаг.
 * Тик принадлежит сцене, чтобы корабль не отвечал за ход мира.
 *
 * Runs with frame priority `-1`, so the ship, the sun, and the stars read
 * the state of the current frame. Must be called once inside `<Canvas>`.
 * Работает с приоритетом кадра `-1`, поэтому корабль, солнце и звёзды читают
 * состояние текущего кадра. Вызывается один раз внутри `<Canvas>`.
 */
export function useFlightSimulation() {
  const flightMotion = useFlightMotion();

  useFrame((_, delta) => {
    flightMotion.update(delta);
  }, -1);
}
