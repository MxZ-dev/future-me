import { useMemo, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CatmullRomCurve3, ExtrudeGeometry, Shape, Vector3 } from 'three'

/* Sixteen toy models, one per career field. Built from primitives, so there is nothing to download. */
type V3 = [number, number, number]
type P = { p?: V3; r?: V3; c: string; s?: number | V3 }
const WHITE = '#f4f5f6', INK = '#343a45', YEL = '#ffce00'
const PI = Math.PI

const Mat = ({ c, glow }: { c: string; glow?: boolean }) => <meshPhysicalMaterial color={c} roughness={0.34} metalness={0} clearcoat={0.7} clearcoatRoughness={0.22} emissive={glow ? c : '#000'} emissiveIntensity={glow ? 0.6 : 0} />
const Box = ({ a, rad = 0.06, p, r, c, glow }: P & { a: V3; rad?: number; glow?: boolean }) => <RoundedBox args={a} radius={Math.min(rad, ...a.map((x) => x / 2.05))} smoothness={3} position={p} rotation={r}><Mat c={c} glow={glow} /></RoundedBox>
const Cyl = ({ a, p, r, c, seg = 40 }: P & { a: V3; seg?: number }) => <mesh position={p} rotation={r}><cylinderGeometry args={[a[0], a[1], a[2], seg]} /><Mat c={c} /></mesh>
const Ball = ({ a, p, s, c }: P & { a: number }) => <mesh position={p} scale={s}><sphereGeometry args={[a, 36, 28]} /><Mat c={c} /></mesh>
const Ring = ({ a, p, r, c, arc = PI * 2 }: P & { a: [number, number]; arc?: number }) => <mesh position={p} rotation={r}><torusGeometry args={[a[0], a[1], 18, 60, arc]} /><Mat c={c} /></mesh>
const Cone = ({ a, p, r, c, seg = 40 }: P & { a: [number, number]; seg?: number }) => <mesh position={p} rotation={r}><coneGeometry args={[a[0], a[1], seg]} /><Mat c={c} /></mesh>

function Slab({ pts, depth, p, r, c }: P & { pts: [number, number][]; depth: number }) {
  const g = useMemo(() => {
    const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath()
    const e = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }); e.translate(0, 0, -depth / 2)
    return e
  }, [pts, depth])
  return <mesh geometry={g} position={p} rotation={r}><Mat c={c} /></mesh>
}
function Wire({ pts, w, c }: { pts: V3[]; w: number; c: string }) {
  const curve = useMemo(() => new CatmullRomCurve3(pts.map((x) => new Vector3(...x)), false, 'catmullrom', 0.1), [pts])
  return <mesh><tubeGeometry args={[curve, 90, w, 12]} /><Mat c={c} /></mesh>
}

const WING: [number, number][] = [[0, 0.32], [1.55, -0.28], [1.55, -0.52], [0, -0.28]]
const TAIL: [number, number][] = [[0, 0.16], [0.6, -0.12], [0.6, -0.26], [0, -0.14]]
const FIN: [number, number][] = [[0, 0], [0.5, 0], [0.2, 0.55], [0, 0.55]]
const PULSE: V3[] = [[-0.95, 0, 0.36], [-0.4, 0, 0.36], [-0.2, 0.42, 0.36], [0.08, -0.42, 0.36], [0.28, 0, 0.36], [0.95, 0, 0.36]]
const TREND: V3[] = [[-1, -0.2, 0.42], [-0.35, 0.3, 0.42], [0.3, 0.55, 0.42], [1, 1.25, 0.42]]

const MODELS: Record<string, (c: string) => ReactNode> = {
  law: (c) => <>
    <group rotation={[0, 0, 0.6]} position={[0, 0.35, 0]}>
      <Cyl a={[0.42, 0.42, 1]} r={[0, 0, PI / 2]} c={c} />
      <Cyl a={[0.5, 0.5, 0.2]} p={[-0.5, 0, 0]} r={[0, 0, PI / 2]} c={WHITE} /><Cyl a={[0.5, 0.5, 0.2]} p={[0.5, 0, 0]} r={[0, 0, PI / 2]} c={WHITE} />
      <Cyl a={[0.1, 0.13, 1.7]} p={[0, -1, 0]} c={INK} />
    </group>
    <Cyl a={[0.72, 0.8, 0.24]} p={[-0.55, -1, 0]} c={INK} /><Cyl a={[0.6, 0.6, 0.06]} p={[-0.55, -0.85, 0]} c={YEL} />
  </>,
  psychology: (c) => <>
    {([[-0.42, 0.42], [0.42, 0.42], [-0.62, -0.05], [0.62, -0.05], [-0.36, -0.4], [0.36, -0.4]] as const).map(([x, y], i) => <Ball key={i} a={0.52} p={[x, y + 0.15, (i % 2 ? 0.06 : -0.02)]} c={i % 2 ? c : WHITE} />)}
    {([[-0.3, 0.1, 0.42], [0.3, 0.1, 0.42], [-0.25, 0.5, -0.4], [0.25, 0.5, -0.4]] as V3[]).map((p, i) => <Ball key={`b${i}`} a={0.44} p={p} c={i % 2 ? c : WHITE} />)}
    <Cyl a={[0.2, 0.14, 0.6]} p={[0, -0.95, -0.1]} c={YEL} />
  </>,
  technology: (c) => <>
    <Box a={[2.3, 0.14, 1.5]} p={[0, -0.7, 0.35]} c={WHITE} />
    <group position={[0, -0.62, -0.4]} rotation={[-0.28, 0, 0]}>
      <Box a={[2.3, 1.5, 0.12]} p={[0, 0.75, 0]} c={INK} /><Box a={[2.08, 1.28, 0.04]} rad={0.02} p={[0, 0.75, 0.07]} c={c} glow />
      {([[-0.5, 1.1, 0.7], [-0.2, 0.85, 0.9], [-0.35, 0.6, 0.6]] as V3[]).map(([x, y, w], i) => <Box key={i} a={[w, 0.1, 0.03]} rad={0.015} p={[x, y, 0.1]} c={i === 1 ? YEL : '#fff'} glow />)}
    </group>
    {[0, 1, 2].map((r) => <Box key={r} a={[1.9 - (r === 2 ? 1 : 0), 0.05, 0.17]} rad={0.02} p={[0, -0.61, 0.1 + r * 0.26]} c={INK} />)}
  </>,
  data: (c) => <>
    <Box a={[2.6, 0.14, 1.1]} p={[0, -0.95, 0]} c={INK} />
    {[0.6, 1.05, 1.3, 2].map((h, i) => <Box key={h} a={[0.44, h, 0.44]} p={[-0.9 + i * 0.6, -0.88 + h / 2, 0]} c={i === 3 ? YEL : i % 2 ? WHITE : c} />)}
    <Wire pts={TREND} w={0.05} c={c} />{TREND.map((p, i) => <Ball key={i} a={0.11} p={p} c={WHITE} />)}
  </>,
  science: (c) => <>
    <mesh position={[0, -0.35, 0]}><cylinderGeometry args={[0.24, 1.02, 1.35, 48, 1, true]} /><meshPhysicalMaterial color="#dfe8ee" transparent opacity={0.32} roughness={0.08} side={2} /></mesh>
    <Cyl a={[0.56, 0.97, 0.78]} p={[0, -0.61, 0]} c={c} /><Cyl a={[1.02, 1.02, 0.06]} p={[0, -1.03, 0]} c={WHITE} />
    <mesh position={[0, 0.65, 0]}><cylinderGeometry args={[0.24, 0.24, 0.75, 40, 1, true]} /><meshPhysicalMaterial color="#dfe8ee" transparent opacity={0.4} roughness={0.08} side={2} /></mesh>
    <Ring a={[0.27, 0.06]} p={[0, 1.02, 0]} r={[PI / 2, 0, 0]} c={WHITE} />
    <Ball a={0.13} p={[0.1, 0.1, 0]} c={YEL} /><Ball a={0.09} p={[-0.08, 0.5, 0.02]} c={c} /><Ball a={0.16} p={[0.15, 1.4, 0]} c={c} /><Ball a={0.09} p={[-0.14, 1.72, 0]} c={YEL} />
  </>,
  engineering: (c) => <>
    {([[-0.4, -0.2, 0.85, 10, c, 0], [0.86, 0.72, 0.5, 8, YEL, 0.25]] as const).map(([x, y, R, n, col, off], k) => (
      <group key={k} position={[x, y, 0]} rotation={[0, 0, off]}>
        <mesh><torusGeometry args={[R * 0.72, R * 0.24, 20, 60]} /><Mat c={col} /></mesh>
        <Cyl a={[R * 0.3, R * 0.3, 0.42]} r={[PI / 2, 0, 0]} c={INK} />
        {[0, 1, 2].map((j) => <Box key={`s${j}`} a={[R * 1.4, R * 0.16, 0.18]} r={[0, 0, (j * PI) / 3]} c={WHITE} />)}
        {Array.from({ length: n }, (_, j) => { const a = (j / n) * PI * 2; return <Box key={j} a={[R * 0.3, R * 0.27, 0.36]} p={[Math.cos(a) * R * 1.02, Math.sin(a) * R * 1.02, 0]} r={[0, 0, a]} c={col} /> })}
      </group>
    ))}
  </>,
  healthcare: (c) => <>
    <Box a={[2.1, 0.76, 0.6]} rad={0.14} c={c} /><Box a={[0.76, 2.1, 0.6]} rad={0.14} c={c} />
    <Wire pts={PULSE} w={0.06} c={WHITE} />
  </>,
  design: (c) => <group rotation={[0, 0, -0.6]}>
    <Cyl a={[0.34, 0.34, 1.7]} p={[0, 0.2, 0]} c={c} seg={6} /><Cone a={[0.34, 0.6]} p={[0, -0.95, 0]} r={[PI, 0, 0]} c="#f1d4aa" seg={6} /><Cone a={[0.115, 0.2]} p={[0, -1.16, 0]} r={[PI, 0, 0]} c={INK} seg={6} />
    <Cyl a={[0.35, 0.35, 0.2]} p={[0, 1.13, 0]} c={WHITE} /><Cyl a={[0.31, 0.33, 0.28]} p={[0, 1.36, 0]} c={YEL} />
  </group>,
  performing: (c) => <>
    <Box a={[2.2, 1.35, 0.2]} p={[0, -0.4, 0]} c={INK} /><Box a={[1.9, 0.1, 0.04]} rad={0.015} p={[0, -0.3, 0.11]} c={WHITE} /><Box a={[1.2, 0.1, 0.04]} rad={0.015} p={[-0.35, -0.6, 0.11]} c={c} />
    <group position={[-1.1, 0.34, 0]} rotation={[0, 0, 0.32]}>
      <Box a={[2.2, 0.32, 0.2]} p={[1.1, 0.12, 0]} c={WHITE} />{[0, 1, 2, 3].map((i) => <Box key={i} a={[0.24, 0.33, 0.215]} rad={0.01} p={[0.35 + i * 0.52, 0.12, 0]} c={c} />)}
    </group>
    <Cyl a={[0.1, 0.1, 0.26]} p={[-1, 0.36, 0]} r={[PI / 2, 0, 0]} c={YEL} />
  </>,
  media: (c) => <group rotation={[0, 0, -0.3]}>
    <mesh position={[0, 0.65, 0]}><capsuleGeometry args={[0.46, 0.5, 12, 40]} /><Mat c={c} /></mesh>
    {[0.35, 0.65, 0.95].map((y) => <Ring key={y} a={[0.465, 0.03]} p={[0, y, 0]} r={[PI / 2, 0, 0]} c={INK} />)}
    <Cyl a={[0.36, 0.3, 0.2]} p={[0, -0.05, 0]} c={YEL} /><Cyl a={[0.25, 0.17, 1.3]} p={[0, -0.75, 0]} c={WHITE} /><Box a={[0.1, 0.22, 0.06]} p={[0, -0.45, 0.22]} c={INK} />
  </group>,
  business: (c) => <group rotation={[0, 0, -0.35]}>
    <Cyl a={[0.46, 0.4, 1.3]} c={WHITE} /><mesh position={[0, 0.64, 0]} scale={[1, 1.75, 1]}><sphereGeometry args={[0.46, 40, 20, 0, PI * 2, 0, PI / 2]} /><Mat c={c} /></mesh>
    <Cyl a={[0.2, 0.2, 0.1]} p={[0, 0.25, 0.42]} r={[PI / 2, 0, 0]} c={INK} /><Ring a={[0.21, 0.05]} p={[0, 0.25, 0.46]} c={YEL} />
    {[0, 1, 2].map((i) => <group key={i} rotation={[0, (i * PI * 2) / 3 + 0.5, 0]}><Slab pts={FIN} depth={0.08} p={[0.36, -0.75, 0]} c={c} /></group>)}
    <Cyl a={[0.28, 0.36, 0.2]} p={[0, -0.74, 0]} c={INK} /><Cone a={[0.28, 0.8]} p={[0, -1.22, 0]} r={[PI, 0, 0]} c={YEL} />
  </group>,
  finance: (c) => <>
    {([[-0.55, 3], [0.55, 6]] as const).map(([x, n]) => Array.from({ length: n }, (_, i) => <group key={`${x}${i}`} position={[x + Math.sin(i * 2.1) * 0.05, -0.95 + i * 0.22, 0]}><Cyl a={[0.52, 0.52, 0.18]} c={i % 2 ? c : YEL} /><Ring a={[0.4, 0.02]} p={[0, 0.09, 0]} r={[PI / 2, 0, 0]} c={WHITE} /></group>))}
    <group position={[-0.55, 0.5, 0.1]} rotation={[PI / 2 - 0.2, 0.2, -0.3]}><Cyl a={[0.56, 0.56, 0.16]} c={c} /><Ring a={[0.42, 0.03]} p={[0, 0.08, 0]} r={[PI / 2, 0, 0]} c={WHITE} /></group>
  </>,
  policy: (c) => <group rotation={[0.2, 0, -0.35]}>
    <Ball a={0.88} c={c} />
    {[0, 1, 2].map((i) => <Ring key={i} a={[0.89, 0.022]} r={[0, (i * PI) / 3, 0]} c={WHITE} />)}<Ring a={[0.89, 0.022]} r={[PI / 2, 0, 0]} c={WHITE} />
    <Ring a={[1.18, 0.07]} arc={PI * 1.25} r={[0, 0, -PI * 0.62]} c={YEL} /><Cyl a={[0.06, 0.06, 0.5]} p={[0, -1.35, 0]} c={INK} /><Cyl a={[0.5, 0.58, 0.14]} p={[0, -1.62, 0]} c={INK} />
  </group>,
  environment: (c) => <>
    <Cyl a={[0.16, 0.24, 1.1]} p={[0, -0.65, 0]} c="#9a6a3c" /><Ball a={0.72} p={[0, 0.45, 0]} c={c} /><Ball a={0.52} p={[-0.6, 0.1, 0.12]} c={c} /><Ball a={0.5} p={[0.6, 0.16, 0.05]} c={c} /><Ball a={0.42} p={[0.2, 1.02, 0]} c={c} />
    <Cyl a={[0.95, 0.7, 0.24]} p={[0, -1.24, 0]} c={INK} />{([[-0.3, 0.6, 0.66], [0.5, 0.35, 0.5], [0.05, 0.1, 0.72]] as V3[]).map((p, i) => <Ball key={i} a={0.12} p={p} c={YEL} />)}
  </>,
  education: (c) => <>
    {([[-0.95, 0.1, c], [-0.6, -0.14, WHITE], [-0.25, 0.06, YEL]] as const).map(([y, ry, col]) => <group key={y} position={[0, y, 0]} rotation={[0, ry, 0]}><Box a={[1.9, 0.3, 1.3]} c={col} /><Box a={[1.84, 0.18, 1.3]} rad={0.02} p={[0.06, 0, 0.04]} c="#ffffff" /></group>)}
    <group position={[0, 0.42, 0]} rotation={[0.12, 0.5, 0.06]}><Cyl a={[0.46, 0.5, 0.4]} p={[0, -0.12, 0]} c={INK} /><Box a={[1.5, 0.1, 1.5]} p={[0, 0.14, 0]} c={c} /><Cyl a={[0.03, 0.03, 0.55]} p={[0.7, -0.12, 0.7]} c={YEL} /><Cone a={[0.09, 0.24]} p={[0.7, -0.45, 0.7]} c={YEL} /></group>
  </>,
  travel: (c) => <group rotation={[0.55, 0.5, 0.16]}>
    <mesh rotation={[PI / 2, 0, 0]}><capsuleGeometry args={[0.3, 1.9, 12, 36]} /><Mat c={WHITE} /></mesh>
    {[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><Slab pts={WING} depth={0.05} p={[0.2, -0.06, 0.1]} r={[-PI / 2, 0, 0]} c={c} /><Slab pts={TAIL} depth={0.04} p={[0.1, 0.05, -1.1]} r={[-PI / 2, 0, 0]} c={c} /><Cyl a={[0.13, 0.11, 0.42]} p={[0.72, -0.2, 0.05]} r={[PI / 2, 0, 0]} c={INK} /></group>)}
    <Slab pts={FIN} depth={0.05} p={[0, 0.2, -1.2]} r={[0, -PI / 2, 0]} c={YEL} /><Box a={[0.4, 0.12, 0.16]} p={[0, 0.17, 1.02]} r={[0.5, 0, 0]} c={INK} />
  </group>,
}

export default function FieldModel({ category, color }: { category: string; color: string }) {
  return <>{(MODELS[category] ?? MODELS.data!)(color)}</>
}
