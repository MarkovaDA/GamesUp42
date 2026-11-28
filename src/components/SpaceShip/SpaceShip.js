import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useFrame, useLoader } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Box3, Mesh, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { spaceShipAppear, spaceShipControl, spaceShipCourse, spaceShipTransform, spaceShipView } from '@/components/SpaceShip/constants';
import { shipMotion, startForward, stopForward } from '@/components/SpaceShip/motion';
import { useParallaxFlight } from '@/components/SpaceShip/useParallaxFlight';
import shipModelUrl from '@/components/SpaceShip/model/spaceship.glb?url';
import { placeInCameraView } from '@/utils/view';
const flightAngle = Math.atan2(spaceShipCourse.y, spaceShipCourse.x);
const courseLength = Math.hypot(spaceShipCourse.x, spaceShipCourse.y) || 1;
function inView(offset) {
    return Math.min(spaceShipView.limit, Math.max(-spaceShipView.limit, offset));
}
function lerp(from, to, t) {
    return from + (to - from) * t;
}
function passVisibility(phase) {
    const edge = 0.07;
    const fadeIn = Math.min(1, phase / edge);
    const fadeOut = Math.min(1, (1 - phase) / edge);
    const fade = Math.min(fadeIn, fadeOut);
    return fade * fade * (3 - 2 * fade);
}
function hullKey(event) {
    const code = event.code || event.key;
    switch (code) {
        case 'ArrowUp':
        case 'Up':
            return 'up';
        case 'ArrowDown':
        case 'Down':
            return 'down';
        case 'ArrowLeft':
        case 'Left':
            return 'left';
        case 'ArrowRight':
        case 'Right':
            return 'right';
        default:
            return null;
    }
}
function isShift(event) {
    return event.key === 'Shift' || event.code === 'ShiftLeft' || event.code === 'ShiftRight';
}
function isEditableTarget(target) {
    if (!(target instanceof HTMLElement)) {
        return false;
    }
    return (target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT');
}
/**
 * Near parallax layer. The hull flies the same course again and again, staying inside the frame.
 * Holding ArrowUp speeds that pass and the star layers behind it.
 * With Shift held, the arrows pitch and bank the hull, then ease back on release.
 * Ближний слой параллакса. Корабль снова и снова проходит один курс и остаётся в кадре.
 * Стрелка вверх ускоряет этот проход и звёзды позади. С Shift стрелки наклоняют корпус.
 */
export function SpaceShip() {
    const gltf = useLoader(GLTFLoader, shipModelUrl);
    const flight = useParallaxFlight();
    const { model, materials } = useMemo(() => {
        const clone = gltf.scene.clone();
        const center = new Box3().setFromObject(clone).getCenter(new Vector3());
        const hullMaterials = [];
        clone.position.sub(center);
        clone.traverse((node) => {
            if (!(node instanceof Mesh)) {
                return;
            }
            node.renderOrder = 10;
            const nodeMaterials = Array.isArray(node.material) ? node.material : [node.material];
            for (const material of nodeMaterials) {
                material.transparent = true;
                material.depthWrite = true;
                material.opacity = 1;
                hullMaterials.push(material);
            }
        });
        return { model: clone, materials: hullMaterials };
    }, [gltf.scene]);
    const groupRef = useRef(null);
    const attitudeRef = useRef(null);
    const elapsed = useRef(0);
    const forward = useMemo(() => new Vector3(), []);
    const right = useMemo(() => new Vector3(), []);
    const up = useMemo(() => new Vector3(), []);
    const pitch = useRef(0);
    const bank = useRef(0);
    const shiftHeld = useRef(false);
    const hullHeld = useRef({ up: false, down: false, left: false, right: false });
    // useParallaxScroll - как это работает и должно работать ? кастомный хук по движению кораблика
    // TODO: refactoring: useParallaxScrolling
    useEffect(() => {
        const releaseHull = () => {
            hullHeld.current.up = false;
            hullHeld.current.down = false;
            hullHeld.current.left = false;
            hullHeld.current.right = false;
            shiftHeld.current = false;
        };
        const releaseControls = () => {
            stopForward();
            releaseHull();
        };
        const syncFlight = () => {
            if (hullHeld.current.up && !shiftHeld.current) {
                startForward();
            }
            else {
                stopForward();
            }
        };
        const handleKeyDown = (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || isEditableTarget(event.target)) {
                return;
            }
            if (isShift(event)) {
                shiftHeld.current = true;
                syncFlight();
                return;
            }
            const key = hullKey(event);
            if (!key) {
                return;
            }
            event.preventDefault();
            if (event.repeat) {
                return;
            }
            hullHeld.current[key] = true;
            if (key === 'up') {
                syncFlight();
            }
        };
        const handleKeyUp = (event) => {
            if (isShift(event)) {
                shiftHeld.current = false;
                syncFlight();
                return;
            }
            const key = hullKey(event);
            if (!key) {
                return;
            }
            hullHeld.current[key] = false;
            if (key === 'up') {
                syncFlight();
            }
        };
        const handleVisibilityChange = () => {
            if (document.hidden) {
                releaseControls();
            }
        };
        document.addEventListener('keydown', handleKeyDown, true);
        document.addEventListener('keyup', handleKeyUp, true);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('keydown', handleKeyDown, true);
            document.removeEventListener('keyup', handleKeyUp, true);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            releaseControls();
        };
    }, []);
    useFrame(({ camera, size, clock }, delta) => {
        if (!groupRef.current) {
            return;
        }
        const appearing = elapsed.current < spaceShipAppear.duration;
        if (appearing) {
            elapsed.current = Math.min(elapsed.current + delta, spaceShipAppear.duration);
        }
        const appear = elapsed.current / spaceShipAppear.duration;
        const eased = 1 - (1 - appear) ** 3;
        const { phase, thrust } = flight.current;
        const arrowing = hullHeld.current.up && !shiftHeld.current ? 1 : 0;
        const boost = Math.max(thrust, arrowing);
        const surge = shipMotion.arrowLead * boost;
        const sway = Math.sin(clock.elapsedTime * 1.6) * 0.028;
        const attitude = shiftHeld.current;
        const pitchSteer = attitude ? Number(hullHeld.current.down) - Number(hullHeld.current.up) : 0;
        const bankSteer = attitude ? Number(hullHeld.current.left) - Number(hullHeld.current.right) : 0;
        const step = Math.min(delta, 0.1);
        const pitchBlend = 1 - Math.exp(-spaceShipTransform.pitchResponse * step);
        const bankBlend = 1 - Math.exp(-spaceShipTransform.bankResponse * step);
        const visible = passVisibility(phase) * eased;
        pitch.current += (pitchSteer * spaceShipTransform.pitch - pitch.current) * pitchBlend;
        bank.current += (bankSteer * spaceShipTransform.bank - bank.current) * bankBlend;
        placeInCameraView(groupRef.current.position, camera, size, lerp(spaceShipView.distance, spaceShipControl.targetDistance, phase) - boost * shipMotion.arrowClose, inView(lerp(spaceShipView.offsetX, spaceShipControl.targetX, phase) +
            spaceShipCourse.x * surge +
            spaceShipAppear.offsetX * (1 - eased) -
            (spaceShipCourse.y / courseLength) * sway), inView(lerp(spaceShipView.offsetY, spaceShipControl.targetY, phase) +
            spaceShipCourse.y * surge +
            spaceShipAppear.offsetY * (1 - eased) +
            (spaceShipCourse.x / courseLength) * sway), { forward, right, up });
        groupRef.current.rotation.set(0, spaceShipTransform.rotation[1], -flightAngle + spaceShipTransform.noseDrop);
        attitudeRef.current?.rotation.set(bank.current, 0, pitch.current);
        groupRef.current.scale.setScalar(spaceShipTransform.scale * eased * lerp(1.08, 0.68, phase) * (1 + boost * shipMotion.arrowGrow));
        for (const material of materials) {
            material.opacity = visible;
        }
    });
    return (_jsxs(_Fragment, { children: [_jsx("ambientLight", { intensity: 0.7 }), _jsx("directionalLight", { position: [4, 6, 8], intensity: 2.2 }), _jsx("group", { ref: groupRef, renderOrder: 5, scale: 0, children: _jsx("group", { ref: attitudeRef, children: _jsx("primitive", { object: model }) }) })] }));
}
