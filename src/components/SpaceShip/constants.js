import { sunView } from '@/components/SunPlanet/materials';
export const spaceShipAppear = {
    duration: 1.4,
    offsetX: 0,
    offsetY: 0,
};
export const spaceShipView = {
    distance: 7,
    offsetX: 0,
    offsetY: -0.32,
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
export const spaceShipCourse = {
    x: spaceShipControl.targetX - spaceShipView.offsetX,
    y: spaceShipControl.targetY - spaceShipView.offsetY,
};
export const spaceShipTransform = {
    rotation: [0, -Math.PI / 2, 0],
    noseDrop: 0,
    pitch: 0.7,
    yaw: 0.6,
    bank: 0.5,
    pitchResponse: 8,
    bankResponse: 8,
    scale: 0.28,
};
