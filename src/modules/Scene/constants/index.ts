export const sceneCamera = {
  position: [0, 2, 8] as [number, number, number],
  fov: 55,
};

/**
 * Picture scale for the ship, sun, hole, planets, and stars.
 * 0.5 draws them about half as large in the same frame.
 * Масштаб картинки: корабль, солнце, дыра, планеты и звёзды.
 * 0.5 рисует их примерно вдвое меньше в том же кадре.
 */
export const sceneScale = 0.5;

export const sceneGl = {
  alpha: true,
};

export const sceneLights = {
  ambient: 0.7,
  sunPosition: [4, 6, 8] as [number, number, number],
  sunIntensity: 2.2,
};

/** Public deploy of this game. / Публичный адрес этой игры. */
export const deployUrl = 'https://markovada.github.io/GamesUp42/';

/**
 * Depth parallax for star layers and ship cycle fade.
 * Off: stars share one scroll speed; ship uses `spaceShipView.fixedPhase` for opacity.
 * On: nearer star shells move faster; ship opacity follows `flightMotion.phase`.
 * Глубинный параллакс слоёв звёзд и цикл прозрачности корабля.
 * Выкл: звёзды с одной скоростью; корабль берёт opacity из `spaceShipView.fixedPhase`.
 * Вкл: ближние оболочки быстрее; opacity корабля идёт по `flightMotion.phase`.
 */
export const parallaxEnabled = false;
