/**
 * Phases of the title cover.
 * Hold: the curtains stay closed. Leaving: they slide apart. Gone: the cover is removed.
 * Фазы заставки.
 * Hold: шторки закрыты. Leaving: шторки разъезжаются. Gone: заставка снята.
 */
export const CoverPhase = {
  Hold: 'hold',
  Leaving: 'leaving',
  Gone: 'gone',
} as const;

export type CoverPhase = (typeof CoverPhase)[keyof typeof CoverPhase];
