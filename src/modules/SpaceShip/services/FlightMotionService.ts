import { hullBurn, hullSwallow } from '@/modules/SpaceShip/constants';
import type {
  FlightHeading,
  FlightMotionConfig,
  MutableFlightHeading,
  SunPassage,
} from '@/modules/SpaceShip/types';
import { clamp01 } from '@/shared/utils/math';

/**
 * Shared flight state: speed, engine thrust, distance flown, heading,
 * how the ship meets the sun (through or past), and whether the hull is burning.
 * The ship, the sun, the planets, and the star layers all read the same instance.
 * Общее состояние полёта: скорость, тяга двигателя, пройденный путь, направление,
 * как корабль встречается с солнцем (сквозь или мимо) и горит ли корпус.
 * Корабль, солнце, планеты и слои звёзд читают один и тот же экземпляр.
 */
export class FlightMotionService {
  private accelerating = false;
  private readonly config: FlightMotionConfig;
  private readonly direction: MutableFlightHeading = { x: 0, y: 0, z: -1 };
  private currentProgress: number;
  private currentThrust = 0;
  private currentVelocity: number;
  private sunPassage: SunPassage = 'approach';
  /** Seconds the hull has been burning after a sun or planet hit. / Секунды, которые корпус горит после попадания в солнце или планету. */
  private burnElapsed = 0;
  /** The hull is burning and has not yet been restored. / Корпус горит и ещё не восстановлен. */
  private hullBurning = false;
  /** Seconds the hull has been falling into the black hole. / Секунды, которые корпус падает в чёрную дыру. */
  private swallowElapsed = 0;
  /** The hole has caught the hull and has not yet released a new chance. / Дыра поймала корпус и ещё не отпустила новый шанс. */
  private hullSwallowing = false;
  /** A planet disk covered the hull since the last step. / Диск планеты накрывал корпус с прошлого шага. */
  private planetContact = false;
  /**
   * The hull has been clear of planets, so the next cover may burn it.
   * Stays false while the ship is still inside the planet that just destroyed it.
   * Корпус уже был свободен от планет, поэтому следующее накрытие может его сжечь.
   * Остаётся ложью, пока корабль ещё внутри планеты, которая его только что уничтожила.
   */
  private contactClear = true;
  /** Times the ship has come back after a sun or planet burn. / Сколько раз корабль вернулся после сгорания в солнце или планете. */
  private returnsCount = 0;
  /** Screen-side the sun flies toward on a past pass (−1 left, +1 right). / Куда уходит солнце при пролёте мимо (−1 влево, +1 вправо). */
  private pastSlideSide = 0;
  private readonly speedMultiplier: number;
  /** Progress where the current sun approach began. Moves forward after each return. / Путь, с которого началось текущее сближение с солнцем. Сдвигается вперёд после каждого возврата. */
  private startProgress: number;
  /** Seconds since this chance began. Speed does not change it. / Секунды с начала этого шанса. Скорость на них не влияет. */
  private chanceElapsed = 0;

  /**
   * Starts at cruise speed, `startPhase` into the first flight cycle.
   * Стартует на крейсерской скорости с точки `startPhase` первого цикла полёта.
   *
   * @param config Speed, acceleration, and cycle settings. / Параметры скорости, ускорения и цикла.
   * @param speedMultiplier Scales how fast progress grows. / Множитель скорости роста пройденного пути.
   */
  constructor(config: FlightMotionConfig, speedMultiplier: number) {
    this.config = config;
    this.speedMultiplier = speedMultiplier;
    this.currentProgress = config.flightCycle * config.startPhase;
    this.startProgress = this.currentProgress;
    this.currentVelocity = config.cruiseSpeed;
  }

  /**
   * Progress of the sun encounter, from 0 to 1. Driven by distance flown.
   * The ship and the sun both read it, so they stay in sync.
   * Прогресс встречи с солнцем от 0 до 1. Считается по пройденному пути.
   * Его читают и корабль, и солнце, поэтому они синхронны.
   */
  get encounter() {
    return clamp01(
      (this.currentProgress - this.startProgress) / this.config.approachDistance,
    );
  }

  /**
   * Seconds since this chance began. Keeps counting after the sun encounter ends.
   * Boost does not shorten it.
   * Секунды с начала этого шанса. Идут и после конца встречи с солнцем.
   * Ускорение их не сокращает.
   */
  get chanceTime() {
    return this.chanceElapsed;
  }

  /**
   * Direction the ship's nose points to. The star layers scroll against it.
   * The same object is returned every time and changes in place, so copy it to keep a snapshot.
   * Направление, куда смотрит нос корабля. Слои звёзд прокручиваются навстречу ему.
   * Всегда возвращается один и тот же объект, он меняется на месте — для снимка значения скопируйте его.
   */
  get heading(): FlightHeading {
    return this.direction;
  }

  /**
   * Position inside the current flight cycle, from 0 to 1; starts over at 1.
   * Положение внутри текущего цикла полёта, от 0 до 1; после 1 начинается заново.
   */
  get phase() {
    return (this.currentProgress % this.config.flightCycle) / this.config.flightCycle;
  }

  /**
   * Total distance flown. Only grows; the flight cycle `phase` is based on it.
   * Общий пройденный путь. Только растёт; на нём основана фаза цикла `phase`.
   */
  get progress() {
    return this.currentProgress;
  }

  /**
   * Engine thrust from 0 (idle) to 1 (full boost). Changes smoothly, not instantly.
   * Тяга двигателя от 0 (холостой ход) до 1 (полное ускорение). Меняется плавно, а не скачком.
   */
  get thrust() {
    return this.currentThrust;
  }

  /**
   * Current forward speed.
   * Текущая скорость движения вперёд.
   */
  get velocity() {
    return this.currentVelocity;
  }

  /**
   * How the ship meets the sun: still approaching, through the disk, or past it.
   * Locked once at the meeting moment from aim vs sun.
   * Как корабль встречается с солнцем: ещё сближение, сквозь диск или мимо.
   * Фиксируется один раз в момент встречи по прицелу и солнцу.
   */
  get passage(): SunPassage {
    return this.sunPassage;
  }

  /**
   * Side the sun slides toward after a dodge (−1 left, +1 right). Zero until past.
   * Сторона, куда уезжает солнце после уворота (−1 влево, +1 вправо). Ноль до past.
   */
  get pastSide() {
    return this.pastSlideSide;
  }

  /**
   * Burn progress after a sun or planet hit, from 0 to 1. Stays 0 until then.
   * Прогресс сгорания после попадания в солнце или планету, от 0 до 1. До удара остаётся 0.
   */
  get burn() {
    return clamp01(this.burnElapsed / hullBurn.duration);
  }

  /**
   * True while the hull is burning. Clears when the burn finishes and the ship returns.
   * Истина, пока корпус горит. Сбрасывается, когда сгорание кончается и корабль возвращается.
   */
  get burning() {
    return this.hullBurning;
  }

  /**
   * Fall into the black hole, from 0 at the catch to 1 when the hull is gone.
   * Падение в чёрную дыру: 0 в момент захвата, 1 когда корпус исчез.
   */
  get swallow() {
    return clamp01(this.swallowElapsed / hullSwallow.duration);
  }

  /**
   * True while the hole is hauling the hull in.
   * Истина, пока дыра затягивает корпус.
   */
  get swallowing() {
    return this.hullSwallowing;
  }

  /**
   * How many times the ship has returned after a sun or planet burn.
   * Сколько раз корабль возвращался после сгорания в солнце или планете.
   */
  get returns() {
    return this.returnsCount;
  }

  /**
   * Turns the boost on or off. Turning it on gives an instant speed kick,
   * so the ship reacts to the key press right away.
   * Включает или выключает ускорение. При включении скорость сразу получает толчок,
   * чтобы корабль откликался на нажатие клавиши без задержки.
   *
   * @param active `true` while the boost key is held. / `true`, пока зажата клавиша ускорения.
   */
  setAccelerating(active: boolean) {
    this.accelerating = active;

    if (active) {
      this.currentVelocity = Math.max(
        this.currentVelocity,
        this.config.boostSpeed * this.config.boostKick,
      );
    }

  }

  /**
   * Sets the direction the ship's nose points to.
   * Задаёт направление, куда смотрит нос корабля.
   */
  setHeading(x: number, y: number, z: number) {
    this.direction.x = x;
    this.direction.y = y;
    this.direction.z = z;
  }

  /**
   * Locks the sun meeting as through (aim hits disk) or past (miss).
   * On a miss, `missSide` is where the aim went; the sun slides the other way.
   * If `missSide` is 0 on a miss, the sun defaults to the right.
   * Ignored if already locked.
   * Фиксирует встречу с солнцем как сквозь (прицел в диске) или мимо (промах).
   * При промахе `missSide` — куда ушёл прицел; солнце уезжает в другую сторону.
   * Если при промахе `missSide` = 0, солнце по умолчанию уходит вправо.
   * Повторный вызов после фиксации игнорируется.
   *
   * @param hits `true` when aim overlaps the sun disk.
   * `true`, если прицел пересекает диск солнца.
   * @param missSide Sign of aim − sun on X when missing (−1 / 0 / +1).
   * Знак прицел − солнце по X при промахе (−1 / 0 / +1).
   */
  resolvePassage(hits: boolean, missSide = 0) {
    if (this.sunPassage !== 'approach' || this.hullSwallowing) {
      return false;
    }

    this.sunPassage = hits ? 'through' : 'past';
    if (hits) {
      this.pastSlideSide = 0;
      this.ignite();
    } else if (missSide < 0) {
      this.pastSlideSide = 1;
    } else if (missSide > 0) {
      this.pastSlideSide = -1;
    } else {
      this.pastSlideSide = 1;
    }

    return true;
  }

  /**
   * Starts the same hull burn a sun hit uses. A second call changes nothing.
   * Запускает то же сгорание корпуса, что и попадание в солнце. Повторный вызов ничего не меняет.
   */
  ignite() {
    if (this.hullSwallowing) {
      return;
    }

    this.hullBurning = true;
  }

  /**
   * The black hole catches the hull and commits the swallow.
   * Ignored while the hull is already burning or already falling in.
   * Чёрная дыра ловит корпус и начинает засасывание.
   * Повторный вызов и вызов во время горения ничего не делают.
   */
  catchHull() {
    if (this.hullSwallowing || this.hullBurning) {
      return false;
    }

    this.hullSwallowing = true;
    this.currentVelocity = Math.min(this.currentVelocity, this.config.cruiseSpeed);
    return true;
  }

  /**
   * A planet disk covers the hull this frame. The first cover starts the burn.
   * After the ship returns, further covers do nothing until that disk has moved off.
   * Диск планеты накрывает корпус в этом кадре. Первое накрытие запускает сгорание.
   * После возвращения корабля следующие накрытия ничего не делают, пока этот диск не уйдёт.
   */
  coverHull() {
    this.planetContact = true;

    if (!this.contactClear || this.burning || this.hullSwallowing) {
      return;
    }

    this.contactClear = false;
    this.ignite();
  }

  /**
   * Instant forward speed kick — used when a past pass locks.
   * Мгновенный толчок вперёд — в момент фиксации пролёта мимо.
   */
  kickForward(amount = 1) {
    const kick = this.config.boostSpeed * this.config.boostKick * amount;
    this.currentVelocity = Math.max(this.currentVelocity, kick);
  }

  /**
   * Restarts cruise, encounter, sun passage, and a planet burn from the beginning.
   * Сбрасывает крейсер, встречу с солнцем, проход и сгорание в планете к началу.
   */
  reset() {
    this.accelerating = false;
    this.currentProgress = this.startProgress;
    this.currentThrust = 0;
    this.currentVelocity = this.config.cruiseSpeed;
    this.sunPassage = 'approach';
    this.pastSlideSide = 0;
    this.burnElapsed = 0;
    this.hullBurning = false;
    this.swallowElapsed = 0;
    this.hullSwallowing = false;
    this.planetContact = false;
    this.contactClear = true;
    this.returnsCount = 0;
    this.chanceElapsed = 0;
    this.direction.x = 0;
    this.direction.y = 0;
    this.direction.z = -1;
  }

  /**
   * Advances the flight by one frame: speed moves toward cruise or boost speed,
   * thrust eases toward its target, and progress grows with the speed.
   * The step is capped at `maxStep`, so a long pause (for example, a hidden tab) does not make the ship jump.
   * Продвигает полёт на один кадр: скорость стремится к крейсерской или ускоренной,
   * тяга плавно подходит к целевой, а пройденный путь растёт вместе со скоростью.
   * Шаг ограничен значением `maxStep`, поэтому после долгой паузы (например, скрытой вкладки) корабль не прыгает вперёд.
   *
   * @param delta Seconds since the previous frame. / Секунды с предыдущего кадра.
   */
  update(delta: number) {
    const step = Math.min(delta, this.config.maxStep);
    const targetSpeed = this.accelerating
      ? this.config.boostSpeed
      : this.config.cruiseSpeed;
    const acceleration = this.accelerating
      ? this.config.boostAcceleration
      : this.config.cruiseAcceleration;

    if (this.hullSwallowing) {
      const trapped = this.config.cruiseSpeed * 0.2;
      const drag = 1 - Math.exp(-8 * step);
      this.currentVelocity += (trapped - this.currentVelocity) * drag;
    } else if (this.currentVelocity < targetSpeed) {
      this.currentVelocity = Math.min(
        targetSpeed,
        this.currentVelocity + acceleration * step,
      );
    } else if (this.currentVelocity > targetSpeed) {
      this.currentVelocity = Math.max(
        targetSpeed,
        this.currentVelocity - this.config.deceleration * step,
      );
    }

    const thrustTarget = this.accelerating ? 1 : 0;
    const thrustResponse = this.accelerating
      ? this.config.thrustRise
      : this.config.thrustFall;
    const thrustBlend = 1 - Math.exp(-thrustResponse * step);
    this.currentThrust += (thrustTarget - this.currentThrust) * thrustBlend;

    this.currentProgress +=
      (this.currentVelocity * this.speedMultiplier * step) / this.config.duration;
    this.chanceElapsed += step;

    if (this.burning) {
      this.burnElapsed = Math.min(hullBurn.duration, this.burnElapsed + step);
    }

    if (this.hullSwallowing) {
      this.swallowElapsed = Math.min(hullSwallow.duration, this.swallowElapsed + step);
    }

    let returned = false;

    const burnedOut = this.hullBurning && this.burnElapsed >= hullBurn.duration;
    const swallowed = this.hullSwallowing && this.swallowElapsed >= hullSwallow.duration;

    if (burnedOut || swallowed) {
      this.finishLoss();
      returned = true;
    }

    if (!returned && !this.planetContact) {
      this.contactClear = true;
    }

    this.planetContact = false;
  }

  /**
   * After a burn or a swallow: a new chance, the sun far away again.
   * The hole's minute keeps running from when movement started.
   * После сгорания или затягивания: новый шанс, солнце снова далеко.
   * Минута дыры продолжает идти с начала движения.
   */
  private finishLoss() {
    this.hullBurning = false;
    this.burnElapsed = 0;
    this.hullSwallowing = false;
    this.swallowElapsed = 0;
    this.returnsCount += 1;
    this.contactClear = false;
    this.startProgress = this.currentProgress;
    this.sunPassage = 'approach';
    this.pastSlideSide = 0;
  }
}
