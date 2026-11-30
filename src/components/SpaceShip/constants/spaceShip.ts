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
  /** How strongly left/right turn the nose while held. / Насколько сильно влево/вправо крутят нос, пока клавиша зажата. */
  turnYaw: 1,
};

export const spaceShipTransform = {
  rotation: [0, -Math.PI / 2, 0] as [number, number, number],
  /** Nose yaw amplitude when turning left/right. / Амплитуда рыскания носа при влево/вправо. */
  yaw: 0.7,
  /** Smooth nose yaw follow for left/right. / Плавное рыскание носа по влево/вправо. */
  yawResponse: 8,
  scale: 0.28,
};
