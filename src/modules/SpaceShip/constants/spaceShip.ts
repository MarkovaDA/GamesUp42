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
 * Straight aim meets the sun (through). Side aim passes by.
 * Hull stays on its screen station; left/right only yaw the nose.
 * Прямой прицел встречает солнце (сквозь). Боковой — мимо.
 * Корпус остаётся на станции; влево/вправо только рыскают носом.
 */
export const spaceShipControl = {
  speed: 1.2,
  /** Shift+arrows spin rate: full turn in about 1.2s. / Скорость Spin по Shift: полный оборот ~1.2с. */
  attitudeSpin: 5.2,
  /**
   * Nose yaw rate, radians per second. Full turn in about 0.75s.
   * Previous turn was 4.6 rad/s with step 0.09 — restore those two to go back.
   * Скорость рыскания носа, радианы в секунду. Полный оборот ~0.75с.
   * Прежний поворот был 4.6 рад/с при шаге 0.09 — верни эти два числа, чтобы вернуться.
   */
  yawRate: 8.4,
  /** Largest nose yaw in one frame, radians. / Наибольший поворот носа за один кадр, в радианах. */
  yawStep: 0.15,
  /** How gently yaw speed eases in and out, seconds. / Насколько мягко скорость рыскания набирается и гаснет, в секундах. */
  yawEase: 0.85,
  /** How fast left/right build lasting sun aim. / Как быстро влево/вправо набирают прицел на солнце. */
  aimRate: 3.2,
  /** Forward speed kick factor on a past pass. / Множитель толчка вперёд при пролёте мимо. */
  dodgeBoost: 2.4,
  /**
   * Aim spread for through / past — does not move the hull on screen.
   * Разброс прицела для сквозь / мимо — корпус на экране не сдвигает.
   */
  aimSpreadX: 1.15,
  aimSpreadY: 0.9,
};

export const spaceShipTransform = {
  rotation: [0, -Math.PI / 2, 0] as [number, number, number],
  scale: 0.336,
};

/**
 * Exhaust tongues at the rear nozzles. Local +X is the tail.
 * Язычки выхлопа у задних сопел. Локальный +X — хвост.
 */
export const engineFlame = {
  length: 7.4,
  radius: 0.42,
  /** Short tongue at idle, longer at full thrust. / Короткий язычок на холостых, длиннее на полной тяге. */
  idleScale: 1,
  boostScale: 1.8,
  /**
   * Centers of the rear-facing blue nozzle disks, just proud of the face.
   * Центры задних голубых дисков сопел, чуть впереди грани.
   */
  nozzles: [
    { x: 5.64, y: -0.27, z: 2.13 },
    { x: 5.64, y: -0.29, z: -2.18 },
  ],
};
