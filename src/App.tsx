import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group, Mesh } from 'three'

function Sun() {
  const meshRef = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += delta * 0.2
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1.2, 32, 32]} />
      <meshStandardMaterial
        color="#ffcc33"
        emissive="#ff8800"
        emissiveIntensity={1.5}
      />
      <pointLight color="#ffaa44" intensity={40} distance={30} />
    </mesh>
  )
}

function Planet() {
  const orbitRef = useRef<Group>(null)
  const meshRef = useRef<Mesh>(null)

  useFrame((_, delta) => {
    if (orbitRef.current) orbitRef.current.rotation.y += delta * 0.5
    if (meshRef.current) meshRef.current.rotation.y += delta * 1.2
  })

  return (
    <group ref={orbitRef}>
      <mesh ref={meshRef} position={[4, 0, 0]}>
        <sphereGeometry args={[0.45, 32, 32]} />
        <meshStandardMaterial color="#4fc3f7" roughness={0.6} metalness={0.1} />
      </mesh>
    </group>
  )
}

function App() {
  return (
    <Canvas camera={{ position: [0, 3, 9], fov: 45 }}>
      <color attach="background" args={['#050510']} />
      <ambientLight intensity={0.15} />
      <Sun />
      <Planet />
    </Canvas>
  )
}

export default App
