import { sceneScale } from '@/modules/Scene/constants';

export const spaceShipAppear = {
  duration: 1.4,
  /**
   * Screen offset where a new chance starts, below the frame, then climbs to the station.
   * Смещение кадра, откуда новый шанс начинает подъём снизу, и дальше идёт к станции.
   */
  riseFrom: -1.7,
  riseDuration: 1.8,
};

/**
 * Centered model units from the hull origin out to the nose, along local −X.
 * Центрированные единицы модели от центра корпуса до носа, вдоль локальной −X.
 */
export const spaceShipHull = {
  nose: 6.99,
  /**
   * Share of the nose length used for the swallow test.
   * 0 waits until the hull center sits on the black core. The nose is already inside by then.
   * Доля длины носа для проверки засасывания.
   * 0 ждёт, пока центр корпуса встанет на чёрное ядро. Нос к этому моменту уже внутри.
   */
  contact: 0,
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
   * Seconds the view takes to settle behind the tail after a turn.
   * Секунды, за которые вид после манёвра снова садится в хвост.
   */
  chaseLag: 0.42,
  /**
   * Nose yaw rate, radians per second. Full turn in about 3s.
   * Previous turn was 4.2 rad/s with step 0.07. The fast one was 8.4 rad/s, step 0.15, ease 0.85.
   * Скорость рыскания носа, радианы в секунду. Полный оборот ~3с.
   * Прошлый поворот был 4.2 рад/с при шаге 0.07. Быстрый — 8.4 рад/с, шаг 0.15, инерция 0.85.
   */
  yawRate: 2.1,
  /** Largest nose yaw in one frame, radians. / Наибольший поворот носа за один кадр, в радианах. */
  yawStep: 0.035,
  /** How gently yaw speed eases in and out, seconds. Smaller means less coast after release. / Насколько мягко скорость рыскания набирается и гаснет, в секундах. Меньше — меньше инерция после отпускания. */
  yawEase: 0.28,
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

/**
 * How long the hull takes to burn away after it hits the sun.
 * Сколько корпус сгорает после попадания в солнце.
 */
export const hullBurn = {
  duration: 2.6,
};

/**
 * How long the hull takes to fall into the black hole before the next chance.
 * Сколько корпус падает в чёрную дыру до следующего шанса.
 */
export const hullSwallow = {
  duration: 2.2,
};

export const spaceShipTransform = {
  rotation: [0, -Math.PI / 2, 0] as [number, number, number],
  scale: 0.28 * sceneScale,
};

/**
 * Conditional lives shown on the control panel. One life drops when the hull starts burning.
 * Условные жизни на панели управления. Одна жизнь снимается, когда корпус начинает гореть.
 */
export const spaceShipLives = {
  start: 100,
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
