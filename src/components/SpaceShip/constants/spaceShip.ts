export const spaceShipAppear = {
  duration: 1.4,
};

export const spaceShipView = {
  distance: 7,
  offsetX: 0,
  offsetY: -0.32,
  /** Cycle phase used while the depth parallax is turned off. / Фаза цикла, пока глубинный параллакс выключен. */
  fixedPhase: 0.35,
  /** Guards distance math against division by zero. / Защищает расчёт расстояний от деления на ноль. */
  minDistance: 0.001,
};

/**
 * Flyby: reach the sun → through (aim 0) or past (steered) → keep going forward.
 * The sun is left behind on its own.
 * Пролёт: к солнцу → сквозь (прицел 0) или мимо (руль) → дальше вперёд.
 * Солнце остаётся позади само.
 */
export const spaceShipControl = {
  speed: 1.2,
  attitudeRate: 1.5,

  /** Encounter progress when the ship meets the sun. / Прогресс encounter в момент встречи с солнцем. */
  passAt: 0.55,
  /** Encounter progress when the ship has cleared the sun. / Прогресс encounter, когда корабль вышел из зоны солнца. */
  exitAt: 0.78,

  /** Sun disk on screen — keep in sync with `sunView` offsets. / Диск солнца на экране — в синхроне со смещениями `sunView`. */
  passX: 0.88,
  passY: 0.84,
  /** Just beyond the sun, still on screen. / Чуть за солнцем, ещё на экране. */
  exitX: 0.96,
  exitY: 0.9,
  /** Forward seat after the pass. / Точка впереди после пролёта. */
  cruiseX: 0.22,
  cruiseY: -0.12,

  /** Full steering shifts the path this far from the sun center. / Полный руль уводит путь на столько от центра солнца. */
  aimSpread: 0.45,
  flybyBank: 0.16,
  courseFollow: 0.25,
};

export const spaceShipTransform = {
  rotation: [0, -Math.PI / 2, 0] as [number, number, number],
  pitch: 0.7,
  yaw: 0.6,
  bank: 0.5,
  pitchResponse: 8,
  bankResponse: 8,
  scale: 0.28,
};
