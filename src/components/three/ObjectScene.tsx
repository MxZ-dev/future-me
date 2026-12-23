import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Box3, PMREMGenerator, Vector3, type Group } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import FieldModel from './objects'

export type Steer = { x: number; y: number; spin: number }
const POSE: [number, number] = [0.16, -0.42]

function Studio() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const p = new PMREMGenerator(gl), t = p.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = t; scene.environmentIntensity = 0.75
    return () => { scene.environment = null; t.dispose(); p.dispose() }
  }, [gl, scene])
  return <><directionalLight position={[-4, 6, 6]} intensity={2.1} /><directionalLight position={[5, -2, 3]} intensity={0.5} /></>
}

function Turn({ field, color, steer, still, onReady }: { field: string; color: string; steer?: RefObject<Steer>; still?: boolean; onReady?: () => void }) {
  const g = useRef<Group>(null), inner = useRef<Group>(null), pop = useRef(0), t0 = useRef(Math.random() * 6), told = useRef(false)
  const model = useMemo(() => <FieldModel category={field} color={color} />, [field, color])
  useEffect(() => {
    const m = inner.current!; m.scale.setScalar(1); m.position.set(0, 0, 0); m.updateWorldMatrix(true, true)
    const inv = m.parent!.matrixWorld.clone().invert(), box = new Box3().setFromObject(m, true).applyMatrix4(inv), c = box.getCenter(new Vector3()), s = box.getSize(new Vector3())
    const k = 2.75 / Math.max(s.x, s.y, s.z * 0.8); m.scale.setScalar(k); m.position.copy(c).multiplyScalar(-k)
    pop.current = 0
  }, [field])
  useFrame((st, dt) => {
    const o = g.current!
    if (still) { o.rotation.set(POSE[0], POSE[1], 0); o.scale.setScalar(1); if (!told.current) { told.current = true; onReady?.() } return }
    const s = steer?.current, t = st.clock.elapsedTime + t0.current, k = 1 - Math.exp(-dt * 6)
    pop.current += (1 - pop.current) * (1 - Math.exp(-dt * 5))
    const p = pop.current
    if (s) s.spin *= Math.exp(-dt * 2.2)
    o.rotation.x += (POSE[0] + Math.sin(t * 0.8) * 0.06 + (s?.y ?? 0) * 0.35 - o.rotation.x) * k
    o.rotation.y += (POSE[1] + Math.sin(t * 0.55) * 0.22 + (s?.x ?? 0) * 0.6 - (1 - p) * 3.4 - o.rotation.y) * k + (s?.spin ?? 0) * dt
    if (o.rotation.y > Math.PI * 1.5) o.rotation.y -= Math.PI * 2; if (o.rotation.y < -Math.PI * 1.7) o.rotation.y += Math.PI * 2
    o.position.y = Math.sin(t * 1.1) * 0.06; o.scale.setScalar(0.55 + 0.45 * p)
    if (!told.current) { told.current = true; onReady?.() }
  })
  return <group ref={g} rotation={[POSE[0], POSE[1], 0]}><group ref={inner}>{model}</group></group>
}

export default function ObjectScene({ field, color, steer, still, live = true, onReady }: { field: string; color: string; steer?: RefObject<Steer>; still?: boolean; live?: boolean; onReady?: () => void }) {
  return (
    <Canvas frameloop={live ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 25 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: still }} style={{ pointerEvents: 'none' }}>
      <Studio /><Turn field={field} color={color} steer={steer} still={still} onReady={onReady} />
    </Canvas>
  )
}
