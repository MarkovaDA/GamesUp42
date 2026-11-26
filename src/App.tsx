import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Group,
  type Mesh,
  type PerspectiveCamera,
  type Points,
} from 'three'

const starVertexShader = /* glsl */ `
  attribute float aSize;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize;
    gl_Position = projectionMatrix * mvPosition;
  }
`

const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    float alpha = smoothstep(0.5, 0.2, dist);
    if (alpha < 0.04) discard;
    gl_FragColor = vec4(vColor, alpha);
  }
`

function Starfield() {
  const pointsRef = useRef<Points>(null)

  const geometry = useMemo(() => {
    const count = 14000
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const pixelRatio = Math.max(window.devicePixelRatio || 1, 1)

    for (let i = 0; i < count; i++) {
      const inBand = i < count * 0.28
      const radius = 90
      let x: number
      let y: number
      let z: number

      if (inBand) {
        const angle = Math.random() * Math.PI * 2
        const spread = (Math.random() - 0.5) * radius * 0.16
        x = Math.cos(angle) * radius
        y = spread
        z = Math.sin(angle) * radius
        const tilt = 0.7
        const tiltedY = y * Math.cos(tilt) - z * Math.sin(tilt)
        const tiltedZ = y * Math.sin(tilt) + z * Math.cos(tilt)
        y = tiltedY
        z = tiltedZ
      } else {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        x = radius * Math.sin(phi) * Math.cos(theta)
        y = radius * Math.sin(phi) * Math.sin(theta)
        z = radius * Math.cos(phi)
      }

      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      const roll = Math.random()
      const warm = roll > 0.9
      const cool = roll < 0.08
      colors[i * 3] = warm ? 1 : cool ? 0.75 : 0.92
      colors[i * 3 + 1] = warm ? 0.86 : cool ? 0.88 : 0.94
      colors[i * 3 + 2] = warm ? 0.7 : 1

      const bright = Math.random() > 0.97
      sizes[i] = (bright ? 3.2 + Math.random() * 1.4 : 1.8 + Math.random() * 1.1) * pixelRatio
    }

    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(positions, 3))
    geo.setAttribute('color', new BufferAttribute(colors, 3))
    geo.setAttribute('aSize', new BufferAttribute(sizes, 1))
    return geo
  }, [])

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.elapsedTime * 0.008
    }
  })

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexColors
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
      />
    </points>
  )
}

const SUN_SCALE = 8.2
const SUN_DISK_FRACTION = 0.72
const CORONA_SCALE = 22

const coronaVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const coronaFragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uLimb;
  uniform float uTime;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float outside = d - uLimb;

    float shell = exp(-pow(outside * 22.0, 2.0));
    float halo = exp(-pow(max(outside, 0.0) * 3.1, 2.0));
    float breathe = 0.92 + 0.08 * sin(uTime * 1.35);

    vec3 shellColor = vec3(1.0, 0.98, 0.9);
    vec3 haloColor = vec3(1.0, 0.58, 0.14);
    vec3 color = shellColor * shell * 1.25 + haloColor * halo * 0.72;

    float alpha = (shell * 0.9 + halo * 0.42) * breathe;
    alpha *= smoothstep(uLimb - 0.045, uLimb + 0.01, d);
    alpha *= 1.0 - smoothstep(0.96, 1.0, d);

    gl_FragColor = vec4(color, alpha);
  }
`

function DistantSun() {
  const sunTexture = useLoader(TextureLoader, '/sun.png?v=2')
  sunTexture.colorSpace = SRGBColorSpace
  const groupRef = useRef<Group>(null)
  const coronaRef = useRef<Mesh>(null)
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
    if (!groupRef.current) return
    const perspective = camera as PerspectiveCamera
    const distance = 60
    const halfHeight = Math.tan((perspective.fov * Math.PI) / 360) * distance
    const halfWidth = halfHeight * (size.width / Math.max(size.height, 1))

    camera.getWorldDirection(forward)
    right.setFromMatrixColumn(camera.matrixWorld, 0)
    up.setFromMatrixColumn(camera.matrixWorld, 1)

    groupRef.current.position
      .copy(camera.position)
      .addScaledVector(forward, distance)
      .addScaledVector(right, halfWidth * 0.78)
      .addScaledVector(up, halfHeight * 0.74)

    coronaUniforms.uTime.value = clock.elapsedTime
    if (coronaRef.current) {
      coronaRef.current.quaternion.copy(camera.quaternion)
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
          map={sunTexture}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  )
}

function App() {
  return (
    <Canvas camera={{ position: [0, 2, 8], fov: 55 }}>
      <color attach="background" args={['#070b18']} />
      <Starfield />
      <Suspense fallback={null}>
        <DistantSun />
      </Suspense>
    </Canvas>
  )
}

export default App
