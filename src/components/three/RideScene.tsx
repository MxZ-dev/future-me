import { useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { CatmullRomCurve3, Color, Matrix4, Object3D, TorusGeometry, Vector3, type InstancedMesh, type PerspectiveCamera } from 'three'
import { CATEGORIES } from '../../data/categories'
import { lineOf } from '../../lib/lines'
import Lights from './Lights'
import FieldModel from './objects'

const PATH = new CatmullRomCurve3([
  [0, 0, 6], [0, 0, -8], [3, 1, -24], [-3, 2.4, -42], [-6, 0.5, -60], [1, -1.5, -78], [6, 0, -96], [2, 2, -114], [0, 1, -134], [0, 1, -152],
].map(([x, y, z]) => new Vector3(x, y, z)))
const UP = new Vector3(0, 1, 0)

/** Position on the path plus a sideways/upward offset. */
function at(t: number, side: number, up: number, out = new Vector3()) {
  const k = Math.min(0.9999, Math.max(0, t))
  PATH.getPointAt(k, out)
  const right = PATH.getTangentAt(k).cross(UP).normalize()
  return out.addScaledVector(right, side).addScaledVector(UP, up)
}

function Tracks() {
  const lines = useMemo(() => CATEGORIES.map((c, i) => {
    // the bundle fills the tunnel floor and walls, crossing over as it goes
    const base = -PI_2 + ((i + 0.5) / CATEGORIES.length - 0.5) * 3.5
    const pts = Array.from({ length: 90 }, (_, k) => {
      const t = k / 89, a = base + Math.sin(t * 9 + i * 0.8) * 0.12, R = 2.7 + Math.sin(t * 14 + i * 1.7) * 0.22
      return at(t, Math.cos(a) * R, Math.sin(a) * R + 0.2)
    })
    return { id: c.id, curve: new CatmullRomCurve3(pts), color: lineOf(c.id).bright }
  }), [])
  return <>{lines.map((l) => <mesh key={l.id}><tubeGeometry args={[l.curve, 260, 0.06, 7]} /><meshStandardMaterial color={l.color} emissive={l.color} emissiveIntensity={0.3} roughness={0.5} /></mesh>)}</>
}
const PI_2 = Math.PI / 2

/** Trains: short bright capsules running both ways along the tunnel. */
function Trains({ still }: { still: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  const N = 14, o = useMemo(() => new Object3D(), []), a = useMemo(() => new Vector3(), []), b = useMemo(() => new Vector3(), [])
  useFrame(({ clock }) => {
    if (!mesh.current) return
    for (let i = 0; i < N; i++) {
      const dir = i % 2 ? 1 : -1, t = (((i / N) + (still ? 0 : clock.elapsedTime) * 0.045 * dir) % 1 + 1) % 1, ang = -PI_2 + (i / (N - 1) - 0.5) * 3.1
      at(t, Math.cos(ang) * 2.5, Math.sin(ang) * 2.5 + 0.2, a); at(t + 0.004, Math.cos(ang) * 2.5, Math.sin(ang) * 2.5 + 0.2, b)
      o.position.copy(a); o.lookAt(b); o.updateMatrix(); mesh.current.setMatrixAt(i, o.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}><boxGeometry args={[0.16, 0.16, 1.3]} /><meshBasicMaterial color="#ffffff" /></instancedMesh>
}

/** Light arches: they are what makes the speed readable. */
function Arches() {
  const { geo, mats } = useMemo(() => {
    const m: Matrix4[] = [], o = new Object3D()
    for (let i = 1; i < 40; i++) { const t = i / 40; at(t, 0, 0.2, o.position); o.lookAt(at(t + 0.005, 0, 0.2)); o.updateMatrix(); m.push(o.matrix.clone()) }
    return { geo: new TorusGeometry(3.5, 0.025, 6, 64), mats: m }
  }, [])
  return <instancedMesh ref={(el) => { if (el) { mats.forEach((m, i) => el.setMatrixAt(i, m)); el.instanceMatrix.needsUpdate = true } }} args={[geo, undefined, mats.length]} frustumCulled={false}><meshBasicMaterial color="#59606d" /></instancedMesh>
}

/** Where along the path each stop sits, given n stops. */
const stopT = (i: number, n: number) => 0.13 + (i / n) * 0.8

function Stop({ category, i, n, narrow }: { category: string; i: number; n: number; narrow: boolean }) {
  const g = useMemo(() => {
    const o = new Object3D(); at(stopT(i, n) + 0.042, narrow ? 0 : i % 2 ? -1.35 : 1.35, narrow ? 0.75 : 0.25, o.position); o.lookAt(at(stopT(i, n), 0, 0.3)); return o
  }, [i, n, narrow])
  const c = lineOf(category).bright
  return (
    <group position={g.position} quaternion={g.quaternion} scale={narrow ? 0.62 : 0.95}>
      <mesh rotation={[-PI_2, 0, 0]} position={[0, -1.75, 0]}><circleGeometry args={[1.5, 48]} /><meshBasicMaterial color={c} /></mesh>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.6}><FieldModel category={category} color={c} /></Float>
    </group>
  )
}

/** Eases into each stop and lingers, instead of a constant dolly. */
function ride(p: number, n: number) {
  const x = p * n, i = Math.min(n - 1, Math.floor(x)), f = x - i
  const e = f < 0.42 ? 0 : (f - 0.42) / 0.58, s = e * e * e * (e * (e * 6 - 15) + 10)
  const from = stopT(i, n), to = i + 1 < n ? stopT(i + 1, n) : 0.985
  return from + (to - from) * s + f * 0.004
}

function Rig({ progress, n }: { progress: RefObject<number>; n: number }) {
  const cam = useThree((s) => s.camera) as PerspectiveCamera
  const cur = useRef(0.02), v = useMemo(() => new Vector3(), []), look = useMemo(() => new Vector3(), [])
  useFrame(({ pointer }, dt) => {
    const goal = ride(progress.current ?? 0, n), prev = cur.current
    cur.current += (goal - cur.current) * Math.min(1, dt * 5)
    const speed = Math.min(1, Math.abs(cur.current - prev) / Math.max(dt, 0.001) * 5)
    at(cur.current, pointer.x * 0.35, 0.3 + pointer.y * 0.2, v); cam.position.copy(v)
    cam.up.set(pointer.x * -0.04, 1, 0)
    cam.lookAt(at(cur.current + 0.045, 0, 0.35, look))
    const fov = 52 + speed * 22
    cam.fov += (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix()
  })
  return null
}

export default function RideScene({ progress, stops, running, narrow }: { progress: RefObject<number>; stops: string[]; running: boolean; narrow: boolean }) {
  return (
    <Canvas flat dpr={[1, narrow ? 1.4 : 1.6]} camera={{ fov: 52, near: 0.1, far: 60 }} frameloop={running ? 'always' : 'never'} onCreated={({ scene }) => { scene.background = new Color('#101216') }}>
      <fog attach="fog" args={['#101216', 9, 42]} />
      <Lights intensity={0.72} />
      <Tracks /><Arches /><Trains still={false} />
      {stops.map((s, i) => <Stop key={s} category={s} i={i} n={stops.length} narrow={narrow} />)}
      <Rig progress={progress} n={stops.length} />
    </Canvas>
  )
}
