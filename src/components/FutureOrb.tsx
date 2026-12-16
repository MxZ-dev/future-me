import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group, Mesh } from 'three'

/** Clay-style "future self": a soft core with small paths orbiting it. Lazy-loaded. */
function Core() {
  const core = useRef<Mesh>(null)
  const ring = useRef<Group>(null)
  const moons = useMemo(() => [
    { r: 1.95, s: 0.2, speed: 0.45, tilt: 0.4, color: '#fbf7ee', phase: 0 },
    { r: 2.35, s: 0.14, speed: -0.32, tilt: -0.6, color: '#ff7a3d', phase: 2 },
    { r: 2.7, s: 0.11, speed: 0.24, tilt: 1.1, color: '#c8f560', phase: 4 },
    { r: 2.1, s: 0.09, speed: 0.6, tilt: -1.2, color: '#b8a8ff', phase: 1 },
  ], [])
  const refs = useRef<(Mesh | null)[]>([])
  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime()
    if (core.current) {
      core.current.rotation.y = t * 0.15 + pointer.x * 0.35
      core.current.rotation.x = pointer.y * -0.25
      const k = 1 + Math.sin(t * 1.2) * 0.02
      core.current.scale.setScalar(k)
    }
    if (ring.current) ring.current.rotation.z = t * 0.05
    moons.forEach((m, i) => {
      const mesh = refs.current[i]
      if (!mesh) return
      const a = t * m.speed + m.phase
      mesh.position.set(Math.cos(a) * m.r, Math.sin(a) * m.r * Math.sin(m.tilt), Math.sin(a) * m.r * Math.cos(m.tilt))
    })
  })
  return (
    <group>
      <mesh ref={core}>
        <icosahedronGeometry args={[1.45, 24]} />
        <meshStandardMaterial color="#7b5cff" roughness={0.45} metalness={0.05} />
      </mesh>
      <group ref={ring}>
        <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[2.25, 0.025, 12, 120]} />
          <meshStandardMaterial color="#fbf7ee" roughness={0.6} emissive="#fbf7ee" emissiveIntensity={0.25} />
        </mesh>
      </group>
      {moons.map((m, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el }}>
          <sphereGeometry args={[m.s, 32, 32]} />
          <meshStandardMaterial color={m.color} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

export default function FutureOrb() {
  return (
    <Canvas camera={{ position: [0, 0, 6.4], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }} aria-hidden>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, -2, -3]} intensity={1.1} color="#ff7a3d" />
      <Core />
    </Canvas>
  )
}
