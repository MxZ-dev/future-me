import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { BackSide, Box3, BoxGeometry, Color, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFSoftShadowMap, PMREMGenerator, Scene, SphereGeometry, Vector3, type Group } from 'three'
import FieldModel from './objects'

export type Steer = { x: number; y: number; spin: number }
const POSE: [number, number] = [0.16, -0.42]

/** A photo studio for reflections: a pale room, one big soft box above, two strips at the sides, a bounce card below. */
function room() {
  const s = new Scene(), lamp = (x: number, y: number, z: number, w: number, h: number, k: number, c = '#ffffff') => { const m = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  s.add(new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: new Color('#aebccd').multiplyScalar(0.72), side: BackSide })))
  lamp(-3, 9, 4, 9, 6, 7.5, '#fffaf2'); lamp(-10, 1, 3, 2.4, 11, 5); lamp(10, 2, 1, 2, 11, 3.4, '#dcebff'); lamp(3, 2, 11, 5, 3, 1.6); lamp(0, -9, 2, 12, 9, 0.9, '#ffe9d6')
  return s
}
function Studio() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const p = new PMREMGenerator(gl), r = room(), t = p.fromScene(r, 0.02).texture
    scene.environment = t; scene.environmentIntensity = 0.82
    r.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshBasicMaterial).dispose() } })
    return () => { scene.environment = null; t.dispose(); p.dispose() }
  }, [gl, scene])
  return <><directionalLight position={[-3.2, 6.5, 5.5]} intensity={1.9} color="#fff6ea" castShadow shadow-mapSize={[1024, 1024]} shadow-radius={7} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-2.6} shadow-camera-right={2.6} shadow-camera-top={2.6} shadow-camera-bottom={-2.6} shadow-camera-near={2} shadow-camera-far={16} /><directionalLight position={[5, 1, -4]} intensity={1.1} color="#dfeaff" /></>
}

function Turn({ field, steer, still, onReady }: { field: string; steer?: RefObject<Steer>; still?: boolean; onReady?: () => void }) {
  const g = useRef<Group>(null), inner = useRef<Group>(null), pop = useRef(0), t0 = useRef(Math.random() * 6), told = useRef(false)
  const model = useMemo(() => <FieldModel category={field} />, [field])
  useEffect(() => {
    // Size it by how big it looks from the front in its resting pose, not by its depth
    const m = inner.current!, o = g.current!, was = { r: o.rotation.clone(), s: o.scale.x, y: o.position.y }
    m.scale.setScalar(1); m.position.set(0, 0, 0); o.rotation.set(POSE[0], POSE[1], 0); o.scale.setScalar(1); o.position.y = 0; o.updateWorldMatrix(true, true)
    const box = new Box3().setFromObject(m, true), s = box.getSize(new Vector3()), c = o.worldToLocal(box.getCenter(new Vector3())), k = Math.min(2.8 / Math.max(s.x, s.y), Math.sqrt(5.7 / (s.x * s.y)))
    m.scale.setScalar(k); m.position.copy(c).multiplyScalar(-k); o.rotation.copy(was.r); o.scale.setScalar(was.s); o.position.y = was.y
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

export default function ObjectScene({ field, steer, still, live = true, onReady }: { field: string; steer?: RefObject<Steer>; still?: boolean; live?: boolean; onReady?: () => void }) {
  return (
    <Canvas shadows={{ type: PCFSoftShadowMap }} frameloop={live ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 8], fov: 25 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: still, toneMapping: NeutralToneMapping, toneMappingExposure: 1 }} style={{ pointerEvents: 'none' }}>
      <Studio /><Turn field={field} steer={steer} still={still} onReady={onReady} />
    </Canvas>
  )
}
