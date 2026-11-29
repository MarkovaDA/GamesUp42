export const spaceShipAppear = {
  duration: 1.4,
  offsetX: 0,
  offsetY: 0,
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

export const spaceShipControl = {
  targetDistance: 15,
  approachX: 0.15,
  approachY: -0.28,
  passX: 1.3,
  passY: 1,
  leaveX: 0.08,
  leaveY: -0.18,
  flybyBank: 0.22,
  /** How strongly the nose turns toward the direction of travel during the flyby. / Насколько сильно нос поворачивается по курсу во время пролёта. */
  courseFollow: 0.4,
  speed: 1.2,
};

/** Gentle idle bobbing of the hull. / Лёгкое покачивание корпуса в полёте. */
export const spaceShipSway = {
  speed: 1.6,
  amount: 0.02,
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
