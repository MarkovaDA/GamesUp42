import { PlanetBody } from '@/modules/RandomPlanet/components/PlanetBody';
import { planetSlots } from '@/modules/RandomPlanet/constants';

/**
 * Planets that pass after the sun. Each keeps its look and travels its own ellipse.
 * Планеты, которые пролетают после солнца. У каждой свой вид и свой эллипс.
 */
export function RandomPlanet() {
  return (
    <>
      {planetSlots.map((slot) => (
        <PlanetBody key={slot} slot={slot} />
      ))}
    </>
  );
}
