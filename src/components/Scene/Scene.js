import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Canvas } from '@react-three/fiber';
import '@/components/Scene/Scene.css';
import { Suspense } from 'react';
import { sceneCamera, sceneGl } from '@/components/Scene/constants';
import { SpaceShip } from '@/components/SpaceShip/SpaceShip';
import { StarPath } from '@/components/StarPath/StarPath';
import { SunPlanet } from '@/components/SunPlanet/SunPlanet';
/**
 * Sky scene with a star path, the sun, and a spaceship.
 * Сцена неба: звёздный путь, солнце и космический корабль.
 */
function Scene() {
    return (_jsx("div", { className: "scene-frame", children: _jsxs(Canvas, { className: "scene", camera: sceneCamera, gl: sceneGl, children: [_jsx(StarPath, {}), _jsxs(Suspense, { fallback: null, children: [_jsx(SunPlanet, {}), _jsx(SpaceShip, {})] })] }) }));
}
export default Scene;
