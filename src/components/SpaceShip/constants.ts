import { sunView } from '@/components/SunPlanet/materials';

export const spaceShipAppear = {
  duration: 1.4,
  offsetX: -0.4,
  offsetY: -0.35,
};

export const spaceShipView = {
  distance: 7,
  offsetX: -0.72,
  offsetY: -0.68,
  limit: 0.86,
};

export const spaceShipControl = {
  speed: 1.2,
  targetX: sunView.offsetX * 0.64,
  targetY: sunView.offsetY * 0.55,
  targetDistance: 15,
  hold: 0.84,
  passAlong: 0.55,
};

export const spaceShipTransform = {
  rotation: [0, 0.9 + Math.PI, 0] as [number, number, number],
  noseDrop: 0.28,
  pitch: Math.PI * 2,
  bank: 0.55,
  pitchResponse: 2.2,
  bankResponse: 8,
  scale: 0.07,
};
