import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, useTexture } from '@react-three/drei'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, SRGBColorSpace, type Group, type Sprite } from 'three'
import { CATEGORIES } from '../../data/categories'
import { TONES, toneOf } from '../../lib/tones'

export type Pilot = { x: number; y: number; lock: -1 | 0 | 1; boost: number }
type Pair = readonly [string, string]
const GAP = 15, SPEED = 5.6

/** A folded dart: two wings and a keel. */
function Plane() {
  const [wings, keel] = useMemo(() => {
    const mk = (p: number[]) => { const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(p, 3)); b.computeVertexNormals(); return b }
    return [mk([0, 0, -1.25, -0.95, 0.16, 0.85, -0.12, 0, 0.85, 0, 0, -1.25, 0.12, 0, 0.85, 0.95, 0.16, 0.85]), mk([0, 0, -1.25, -0.12, 0, 0.85, 0, -0.42, 0.85, 0, 0, -1.25, 0, -0.42, 0.85, 0.12, 0, 0.85])]
  }, [])
  return <group><mesh geometry={wings}><meshStandardMaterial color="#ffffff" side={DoubleSide} roughness={0.8} flatShading /></mesh><mesh geometry={keel}><meshStandardMaterial color="#a9c6e8" side={DoubleSide} roughness={0.9} flatShading /></mesh></group>
}

function Ring({ id, label, x, hot }: { id: string; label: string; x: number; hot: boolean }) {
  const map = useTexture(`/objects/${id}.webp`), obj = useRef<Sprite>(null)
  useMemo(() => { map.colorSpace = SRGBColorSpace }, [map])
  useFrame((s) => { if (obj.current) { obj.current.position.y = Math.sin(s.clock.elapsedTime * 1.6 + x) * 0.07; obj.current.material.rotation = Math.sin(s.clock.elapsedTime * 0.9 + x) * 0.12 } })
  return (
    <group position={[x, 0, 0]}>
      <mesh><torusGeometry args={[1.5, 0.13, 20, 72]} /><meshStandardMaterial color={TONES[toneOf(id)].bg} emissive={TONES[toneOf(id)].bg} emissiveIntensity={0.35} roughness={0.4} /></mesh>
      <sprite ref={obj} scale={2.3}><spriteMaterial map={map} transparent depthWrite={false} /></sprite>
      {hot && <Html center position={[0, 2.05, 0]} zIndexRange={[3, 0]} style={{ pointerEvents: 'none' }}><span className="block whitespace-nowrap rounded-full bg-white px-3 py-1 text-base font-semibold text-night">{label}</span></Html>}
    </group>
  )
}

function Clouds() {
  const map = useTexture('/sky/puff.webp'), g = useRef<Group>(null)
  const list = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: ((i * 7.3) % 26) - 13, y: i % 2 ? -3.4 - (i % 3) : 3.6 + (i % 4), z: -i * 4.5, s: 5 + (i % 4) * 1.4 })), [])
  useFrame((_, dt) => { for (const c of g.current!.children) { c.position.z += dt * SPEED * 1.15; if (c.position.z > 7) c.position.z -= 72 } })
  return <group ref={g}>{list.map((c, i) => <sprite key={i} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.45, 1]}><spriteMaterial map={map} transparent opacity={0.9} depthWrite={false} /></sprite>)}</group>
}

function World({ pairs, names, at, flying, pilot, onPass }: { pairs: readonly Pair[]; names: (id: string) => string; at: number; flying: boolean; pilot: RefObject<Pilot>; onPass: (side: 0 | 1) => void }) {
  const plane = useRef<Group>(null), gates = useRef<Group>(null), roll = useRef(0), z = useRef(0), passed = useRef(0), narrow = useThree((s) => s.size.width < 640), spread = narrow ? 1.62 : 2.5
  useEffect(() => { if (flying) { z.current = 0; passed.current = 0 } }, [flying])
  useEffect(() => { if (at) roll.current = Math.PI * 2 }, [at])
  useFrame((s, raw) => {
    const dt = Math.min(raw, 0.05), p = plane.current!, c = pilot.current, t = s.clock.elapsedTime, k = 1 - Math.exp(-dt * 5)
    const left = GAP * (passed.current + 1) - z.current, side = c.lock || (left < 4.5 && passed.current < pairs.length ? (p.position.x < 0 ? -1 : 1) : 0) // close to a gate, the ring pulls you in
    const gx = flying ? (side ? side * spread : c.x * spread * 1.35) : Math.sin(t * 0.7) * 1.3, gy = flying ? (side ? 0 : c.y * 1) : Math.sin(t * 1.1) * 0.3
    const vx = gx - p.position.x
    p.position.x += vx * k; p.position.y += (gy - p.position.y) * k
    roll.current *= Math.exp(-dt * 4.2)
    p.rotation.set(0.32 + (gy - p.position.y) * 0.4, -vx * 0.14, -vx * 0.42 + roll.current * (p.position.x > 0 ? -1 : 1))
    if (flying) {
      c.boost *= Math.exp(-dt * 1.4); z.current += dt * SPEED * (1 + c.boost)
      gates.current!.position.z = z.current
      if (passed.current < pairs.length && z.current >= GAP * (passed.current + 1)) { passed.current++; c.lock = 0; onPass(p.position.x < 0 ? 0 : 1) }
    }
  })
  return (
    <>
      <ambientLight intensity={2.1} /><directionalLight position={[3, 6, 5]} intensity={1.6} />
      <Clouds />
      <group ref={plane} scale={narrow ? 0.62 : 0.8}><Plane /></group>
      <group ref={gates}>
        {flying && pairs.map((pr, i) => i >= at && i < at + 3 && <group key={i} position={[0, 0, -GAP * (i + 1)]}>{pr.map((id, j) => <Suspense key={id} fallback={null}><Ring id={id} label={names(id)} x={j ? spread : -spread} hot={i === at} /></Suspense>)}</group>)}
      </group>
    </>
  )
}

CATEGORIES.forEach((c) => useTexture.preload(`/objects/${c.id}.webp`))

export default function FlightScene({ live, ...rest }: { live: boolean } & Parameters<typeof World>[0]) {
  return <Canvas flat frameloop={live ? 'always' : 'never'} dpr={[1, 1.5]} camera={{ position: [0, 1.5, 6.4], fov: 50 }} gl={{ alpha: true }} style={{ pointerEvents: 'none' }} onCreated={({ camera }) => camera.lookAt(0, 0.1, -4)}><World {...rest} /></Canvas>
}
