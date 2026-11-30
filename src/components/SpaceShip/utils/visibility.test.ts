import { describe, expect, it } from 'vitest';
import { phaseVisibility } from '@/components/SpaceShip/utils';

describe('phaseVisibility', () => {
  it('is hidden at the cycle edges and fully visible in the middle', () => {
    expect(phaseVisibility(0)).toBe(0);
    expect(phaseVisibility(1)).toBe(0);
    expect(phaseVisibility(0.5)).toBe(1);
  });
});
