/**
 * Milky-way band: share of stars in the strip, tilt, and thickness.
 * Полоса Млечного Пути: доля звёзд в ленте, наклон и толщина.
 */
export const starBand = {
  fraction: 0.28,
  tilt: 0.7,
  spread: 0.16,
};

/**
 * Weighted RGB palette: `[weight, r, g, b]`. Weights should sum to ~1.
 * Взвешенная RGB-палитра: `[weight, r, g, b]`. Сумма весов ≈ 1.
 */
export type StarPaletteEntry = [weight: number, r: number, g: number, b: number];

export const starPalette: StarPaletteEntry[] = [
  [0.34, 0.96, 0.97, 1],
  [0.16, 0.78, 0.62, 1],
  [0.12, 0.86, 0.72, 1],
  [0.14, 1, 1, 1],
  [0.12, 0.74, 0.36, 1],
  [0.12, 1, 0.58, 0.8],
];
