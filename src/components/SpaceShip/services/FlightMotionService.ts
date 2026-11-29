import type {
  FlightHeading,
  FlightMotionConfig,
  MutableFlightHeading,
} from '@/components/SpaceShip/types';
import { clamp01 } from '@/utils/math';

/**
 * Shared flight state: speed, engine thrust, distance flown, and heading.
 * The ship, the sun, and the star layers all read the same instance.
 * Общее состояние полёта: скорость, тяга двигателя, пройденный путь и направление.
 * Корабль, солнце и слои звёзд читают один и тот же экземпляр.
 */
export class FlightMotionService {
  private accelerating = false;
  private readonly config: FlightMotionConfig;
  private readonly direction: MutableFlightHeading = { x: 0, y: 0, z: -1 };
  private currentEncounter = 0;
  private currentProgress: number;
  private currentThrust = 0;
  private currentVelocity: number;
  private readonly speedMultiplier: number;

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
    this.currentVelocity = config.cruiseSpeed;
  }

  /**
   * Progress of the flyby past the sun, from 0 (approach starts) to 1 (sun left behind).
   * The ship and the sun both read it, so they always stay in sync. It stops at 1.
   * Прогресс пролёта мимо солнца: от 0 (начало сближения) до 1 (солнце осталось позади).
   * Его читают и корабль, и солнце, поэтому они всегда синхронны. Останавливается на 1.
   */
  get encounter() {
    return this.currentEncounter;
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
   * Advances the flight by one frame: speed moves toward cruise or boost speed,
   * thrust eases toward its target, progress grows with the speed, and the flyby
   * moves on in time, up to `encounterBoost` times faster at full boost.
   * The step is capped at `maxStep`, so a long pause (for example, a hidden tab) does not make the ship jump.
   * Продвигает полёт на один кадр: скорость стремится к крейсерской или ускоренной,
   * тяга плавно подходит к целевой, пройденный путь растёт вместе со скоростью, а пролёт
   * идёт по времени и при полном ускорении становится до `encounterBoost` раз быстрее.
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

    if (this.currentVelocity < targetSpeed) {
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

    const boostShare = clamp01(
      (this.currentVelocity - this.config.cruiseSpeed) /
        (this.config.boostSpeed - this.config.cruiseSpeed),
    );
    const encounterRate = 1 + boostShare * (this.config.encounterBoost - 1);
    this.currentEncounter = clamp01(
      this.currentEncounter + (step * encounterRate) / this.config.encounterDuration,
    );
  }
}
