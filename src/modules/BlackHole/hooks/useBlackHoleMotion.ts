import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group, Mesh, ShaderMaterial } from 'three';
import { cameraView } from '@/modules/Scene';
import { useFlightMotion } from '@/modules/SpaceShip/providers';
import { sampleBlackHoleApproach } from '@/modules/BlackHole/utils';

/**
 * Places the black-hole portrait in frame and keeps it camera-facing.
 * Ставит портрет чёрной дыры в кадр и держит его лицом к камере.
 */
export function useBlackHoleMotion() {
  const flightMotion = useFlightMotion();
  const groupRef = useRef<Group>(null);
  const portraitRef = useRef<Mesh>(null);
  const materialRef = useRef<ShaderMaterial>(null);

  useFrame(({ camera, size, clock }) => {
    const group = groupRef.current;

    if (!group) {
      return;
    }

    const progress = clampEncounter(flightMotion.encounter);
    const hole = sampleBlackHoleApproach(progress);

    group.visible = hole.inFrame;
    cameraView.place(
      group.position,
      camera,
      size,
      hole.distance,
      hole.offsetX,
      hole.offsetY,
    );
    group.scale.setScalar(hole.scale);

    if (portraitRef.current) {
      portraitRef.current.quaternion.copy(camera.quaternion);
    }

    if (materialRef.current) {
      materialRef.current.uniforms.uOpacity.value = hole.opacity;
      materialRef.current.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return { groupRef, materialRef, portraitRef };
}

function clampEncounter(encounter: number) {
  return Math.min(1, Math.max(0, (encounter - 0.05) / 0.7));
}
