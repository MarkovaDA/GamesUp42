import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Vector3 } from 'three';
import { spaceShipCourse } from '@/components/SpaceShip/constants';
import { forwardThrust, forwardVelocity, shipMotion } from '@/components/SpaceShip/motion';
import { starLayers } from '@/components/StarPath/layers';
import { createStarFieldMaterial } from '@/components/StarPath/materials';
import { createStarfieldGeometry } from '@/utils/starfield';
const courseLength = Math.hypot(spaceShipCourse.x, spaceShipCourse.y) || 1;
const courseX = spaceShipCourse.x / courseLength;
const courseY = spaceShipCourse.y / courseLength;
function wrap(value, span) {
    const next = value % span;
    return next < 0 ? next + span : next;
}
function StarLayer({ layer }) {
    const pointsRef = useRef(null);
    const materialRef = useRef(null);
    const geometry = useMemo(() => createStarfieldGeometry(layer.count, layer.radius, layer.size), [layer]);
    const material = useMemo(() => createStarFieldMaterial({
        uOffset: { value: new Vector3() },
        uSpan: { value: layer.radius * 2 },
        uBrightness: { value: layer.brightness },
    }), [layer]);
    useFrame(({ camera, clock }, delta) => {
        const offset = materialRef.current?.uniforms.uOffset?.value;
        const span = materialRef.current?.uniforms.uSpan?.value;
        if (offset && span) {
            const step = Math.min(delta, 0.1);
            const thrust = forwardThrust();
            const flow = shipMotion.starFlow * layer.speed * forwardVelocity() * (1 + thrust * shipMotion.starBoost) * step;
            offset.x = wrap(offset.x - courseX * layer.lateral * flow, span);
            offset.y = wrap(offset.y - courseY * layer.lateral * flow, span);
            offset.z = wrap(offset.z + flow, span);
        }
        if (!pointsRef.current) {
            return;
        }
        pointsRef.current.position.copy(camera.position);
        pointsRef.current.rotation.y = clock.elapsedTime * layer.spin;
    });
    return (_jsx("points", { ref: pointsRef, geometry: geometry, renderOrder: 0, children: _jsx("shaderMaterial", { ref: materialRef, ...material }) }));
}
/**
 * Far parallax layers. Each shell scrolls forever, and nearer shells move faster.
 * Дальние слои параллакса. Каждый слой идёт без конца, ближние быстрее дальних.
 */
export function StarPath() {
    return (_jsx(_Fragment, { children: starLayers.map((layer) => (_jsx(StarLayer, { layer: layer }, layer.radius))) }));
}
