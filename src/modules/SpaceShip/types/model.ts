import type { Color, Material } from 'three';

/** Material fields the hull fade and heat need. / Поля материала, которые нужны для гашения и нагрева корпуса. */
export type HullMaterial = Material & {
  color?: Color;
  emissive?: Color;
  emissiveIntensity?: number;
};

/** One hull material and the colors to restore after heat. / Один материал корпуса и цвета для возврата после нагрева. */
export type HullMaterialState = {
  material: HullMaterial;
  color: Color | null;
  emissive: Color | null;
  emissiveIntensity: number;
};
