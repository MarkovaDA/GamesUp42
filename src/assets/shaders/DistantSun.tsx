import { useFrame, useLoader } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  DoubleSide,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Group,
  type Mesh,
  type SpriteMaterial,
} from 'three'
import { placeInCameraView } from '../../utils/view'
import { coronaFragmentShader } from './coronaFragmentShader'
import { coronaVertexShader } from './coronaVertexShader'

const SUN_SCALE = 8.2
const SUN_DISK_FRACTION = 0.72
const CORONA_SCALE = 22
const SUN_SPIN = 0.2

export function DistantSun() {
  const sunTexture = useLoader(TextureLoader, '/sun.png?v=2')
  sunTexture.colorSpace = SRGBColorSpace
  
  const groupRef = useRef<Group>(null)
  const coronaRef = useRef<Mesh>(null)
  const sunMaterialRef = useRef<SpriteMaterial>(null)
  const forward = useMemo(() => new Vector3(), [])
  const right = useMemo(() => new Vector3(), [])
  const up = useMemo(() => new Vector3(), [])
  const coronaUniforms = useMemo(
    () => ({
      uLimb: { value: (SUN_DISK_FRACTION * SUN_SCALE) / CORONA_SCALE },
      uTime: { value: 0 },
    }),
    [],
  )

  useFrame(({ camera, size, clock }) => {
    if (!groupRef.current) return;

    placeInCameraView(groupRef.current.position, camera, size, 60, 0.78, 0.74, {
      forward,
      right,
      up,
    })

    coronaUniforms.uTime.value = clock.elapsedTime
   
    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion)
    }

    if (sunMaterialRef.current) {
      sunMaterialRef.current.rotation = clock.elapsedTime * SUN_SPIN
    }
  })

  return (
    <group ref={groupRef}>
      <mesh ref={coronaRef} scale={CORONA_SCALE} renderOrder={0}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={DoubleSide}
          blending={AdditiveBlending}
          toneMapped={false}
          uniforms={coronaUniforms}
          vertexShader={coronaVertexShader}
          fragmentShader={coronaFragmentShader}
        />
      </mesh>
      <sprite scale={[SUN_SCALE, SUN_SCALE, 1]} renderOrder={1}>
        <spriteMaterial
          ref={sunMaterialRef}
          map={sunTexture}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}
