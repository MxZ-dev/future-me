import { useMemo } from 'react'
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry,
  Mesh, MeshPhysicalMaterial, Path, RepeatWrapping, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type Material, type MeshPhysicalMaterialParameters,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/* Sixteen models, one per career field, turned, extruded and sculpted in code: nothing to download. */
type XY = [number, number]
type V3 = [number, number, number]
const PI = Math.PI, INK = '#1c2433', WOOD = '#8a3f1c'

/* ---------- Materials ---------- */
const mat = (color: string, o: MeshPhysicalMaterialParameters = {}) => new MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.28, ...o })
const satin = (c: string) => mat(c, { roughness: 0.62, clearcoat: 0.12, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new Color(c).lerp(new Color('#fff'), 0.5) })
const metal = (c: string, roughness = 0.24) => mat(c, { metalness: 1, roughness, clearcoat: 0 })
/** Metals keep a little body colour, so they stay bright on any background. */
const gold = () => mat('#ffc933', { metalness: 0.45, roughness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.12, emissive: new Color('#ff9a00'), emissiveIntensity: 0.16 }), steel = () => mat('#d5dde8', { metalness: 0.7, roughness: 0.26, clearcoat: 0.4 })
const glow = (c: string, k = 1) => mat(c, { emissive: new Color(c), emissiveIntensity: k, roughness: 0.6, clearcoat: 0 })
const glass = () => mat('#eaf6ff', { transparent: true, opacity: 0.2, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, side: DoubleSide, depthWrite: false, envMapIntensity: 2.4 })

/* ---------- Shapes ---------- */
/** Softens the corners of a polyline. Points are [x, y] or [x, y, radius]. */
function soften(pts: (XY | V3)[], r: number, closed = false) {
  const out: Vector2[] = [], n = pts.length, v = pts.map((p) => new Vector2(p[0], p[1]))
  for (let i = 0; i < n; i++) {
    const p = v[i]!, rr = pts[i]![2] ?? r
    if ((!closed && (i === 0 || i === n - 1)) || rr <= 0) { out.push(p); continue }
    const a = v[(i + n - 1) % n]!, b = v[(i + 1) % n]!, k = Math.min(rr, p.distanceTo(a) * 0.48, p.distanceTo(b) * 0.48)
    const s = p.clone().add(a.clone().sub(p).setLength(k)), e = p.clone().add(b.clone().sub(p).setLength(k))
    for (let j = 0; j <= 7; j++) { const t = j / 7, u = 1 - t; out.push(new Vector2(u * u * s.x + 2 * u * t * p.x + t * t * e.x, u * u * s.y + 2 * u * t * p.y + t * t * e.y)) }
  }
  return out
}
/** Spins a softened profile, bottom to top, like wood on a lathe. */
const lathe = (pts: (XY | V3)[], r = 0.05, seg = 72) => new LatheGeometry(soften(pts, r), seg)
const outline = (pts: (XY | V3)[], r: number) => new Shape(soften(pts, r, true))
/** Extrudes a shape to an overall depth with a generous rounded edge. */
function slab(s: Shape, depth: number, bevel = 0.05, seg = 5) { const g = new ExtrudeGeometry(s, { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, bevelOffset: -bevel, curveSegments: 28 }); g.translate(0, 0, -Math.max(0.001, depth - bevel * 2) / 2); return g }
const boxes = new Map<string, RoundedBoxGeometry>()
const box = (x: number, y: number, z: number, r = 0.06) => { const id = [x, y, z, r].join(), k = Math.min(r, x / 2.02, y / 2.02, z / 2.02), b = boxes.get(id) ?? new RoundedBoxGeometry(x, y, z, k < 0.03 ? 2 : 5, k); boxes.set(id, b); return b }
const ball = (r: number, seg = 48) => new SphereGeometry(r, seg, Math.round(seg * 0.7))
const tube = (pts: V3[], r: number, tension = 0.5, seg = 120) => new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', tension), seg, r, 16)
const ring = (r: number, t: number, arc = PI * 2) => new TorusGeometry(r, t, 18, 80, arc)

function add(g: Group, geo: BufferGeometry, m: Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 | number = 1) {
  const o = new Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(...s)
  const clear = (m as MeshPhysicalMaterial).transparent; o.castShadow = !clear; o.receiveShadow = !clear; g.add(o); return o
}
function sub(g: Group, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s = 1) { const k = new Group(); k.position.set(...p); k.rotation.set(...r); k.scale.setScalar(s); g.add(k); return k }

/** A closed surface from rings of points: i runs from the centre to the last ring, j goes round. Normals are joined at the seam and at the poles. */
function rings(N: number, M: number, at: (i: number, j: number) => V3, flip = false, poles: number[] = [0]) {
  const W = M + 1, p = new Float32Array((N + 1) * W * 3), ix: number[] = []
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) p.set(at(i, j % M), (i * W + j) * 3)
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const v = i * W + j, w = v + W; if (flip) ix.push(v, v + 1, w, w, v + 1, w + 1); else ix.push(v, w, v + 1, w, w + 1, v + 1) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals()
  const n = g.attributes.normal!.array as Float32Array, join = (ids: number[]) => { const v = new Vector3(); ids.forEach((k) => v.add(new Vector3(n[k * 3], n[k * 3 + 1], n[k * 3 + 2]))); v.normalize(); ids.forEach((k) => n.set([v.x, v.y, v.z], k * 3)) }
  for (let i = 0; i <= N; i++) join([i * W, i * W + M]); for (const i of poles) join(Array.from({ length: W }, (_, j) => i * W + j))
  return g
}
/** A ball whose radius f changes by direction, tinted as it goes: creases dark, tops light. */
function sculpt(M: number, N: number, f: (d: Vector3) => { r: number; k: number }, deep: string, high: string) {
  const col = new Float32Array((N + 1) * (M + 1) * 3), v = new Vector3(), a = new Color(deep), b = new Color(high), c = new Color()
  const g = rings(N, M, (i, j) => { const t = (i / N) * PI, u = (j / M) * PI * 2; v.set(Math.sin(t) * Math.cos(u), Math.cos(t), -Math.sin(t) * Math.sin(u)); const { r, k } = f(v); c.copy(a).lerp(b, Math.max(0, Math.min(1, k))); for (const q of j ? [j] : [0, M]) col.set([c.r, c.g, c.b], (i * (M + 1) + q) * 3); return [v.x * r, v.y * r, v.z * r] }, false, [0, N])
  g.setAttribute('color', new BufferAttribute(col, 3)); return g
}
const painted = (o: MeshPhysicalMaterialParameters = {}) => mat('#ffffff', { vertexColors: true, ...o })

const star = (R: number, r: number, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * PI * 2 + PI / 2, k = i % 2 ? r : R; return [Math.cos(a) * k, Math.sin(a) * k] as XY })
const plus = (a: number, b: number): XY[] => [[-b, a], [b, a], [b, b], [a, b], [a, -b], [b, -b], [b, -a], [-b, -a], [-b, -b], [-a, -b], [-a, b], [-b, b]]
function gear(R: number, teeth: number, hole: number, windows: number) {
  const pts: XY[] = [], step = (PI * 2) / teeth
  for (let i = 0; i < teeth; i++) for (const [o, k] of [[-0.29, 0.86], [-0.17, 1.04], [0.17, 1.04], [0.29, 0.86]] as const) pts.push([Math.cos((i + o) * step) * R * k, Math.sin((i + o) * step) * R * k])
  const s = outline(pts, R * 0.05)
  s.holes.push(new Path().absarc(0, 0, hole, 0, PI * 2, true))
  for (let i = 0; i < windows; i++) { const a = (i / windows) * PI * 2 + 0.3; s.holes.push(new Path().absarc(Math.cos(a) * R * 0.53, Math.sin(a) * R * 0.53, R * 0.145, 0, PI * 2, true)) }
  return s
}
let grid: CanvasTexture | null = null
/** The woven metal of a microphone head. */
function mesh() {
  if (!grid) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#000'; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.arc(a!, b!, 13, 0, 7); x.fill() } grid = new CanvasTexture(c); grid.wrapS = grid.wrapT = RepeatWrapping; grid.repeat.set(26, 13); grid.anisotropy = 8 }
  return grid
}

/* ---------- The sixteen ---------- */
const MODELS: Record<string, (g: Group) => void> = {
  law(g) {
    const wood = mat(WOOD, { roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.16 }), dark = mat('#5e2610', { roughness: 0.36, clearcoat: 1 }), au = gold()
    const h = sub(g, [0.1, 0.62, 0], [0, 0, -0.52])
    add(h, lathe([[0, -0.92], [0.44, -0.92], [0.5, -0.84], [0.5, -0.62], [0.42, -0.56], [0.42, -0.5], [0.47, -0.44], [0.4, 0, 0.5], [0.47, 0.44], [0.42, 0.5], [0.42, 0.56], [0.5, 0.62], [0.5, 0.84], [0.44, 0.92], [0, 0.92]], 0.05), wood, [0, 0, 0], [0, 0, PI / 2])
    for (const x of [-0.53, 0.53]) add(h, ring(0.435, 0.045), au, [x, 0, 0], [0, PI / 2, 0])
    add(h, lathe([[0, -2.15], [0.13, -2.15], [0.19, -2.02], [0.17, -1.86], [0.1, -1.72], [0.12, -1.2, 0.4], [0.085, -0.62], [0.13, -0.5], [0.13, -0.3], [0, -0.3]], 0.05), dark)
    add(h, ring(0.115, 0.035), au, [0, -0.6, 0], [PI / 2, 0, 0]); add(h, ring(0.115, 0.035), au, [0, -1.72, 0], [PI / 2, 0, 0])
    add(g, lathe([[0, -1.52], [0.92, -1.52], [0.98, -1.46], [0.94, -1.3], [0.8, -1.24], [0.78, -1.1], [0.7, -1.02], [0, -1.02]], 0.05), wood, [-0.62, 0, 0.1]); add(g, ring(0.79, 0.035), au, [-0.62, -1.18, 0.1], [PI / 2, 0, 0])
  },
  psychology(g) {
    const fold = (d: Vector3, s: number) => { const x = d.x * 3.1 + s, y = d.y * 3.1, z = d.z * 3.1, w = Math.sin(x * 1.9 + Math.sin(z * 2.1) * 1.1) + Math.sin(y * 2.3 + Math.sin(x * 1.7 + s) * 1.3) + Math.sin(z * 2 + Math.sin(y * 1.9) * 1.2); return Math.pow(Math.min(1, Math.abs(Math.sin(w * 1.75 + d.y * 2))), 0.55) }
    const skin = painted({ roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 })
    for (const s of [-1, 1]) add(g, sculpt(220, 150, (d) => { const k = fold(d, s * 2.7), flat = d.x * s < 0 ? 1 - Math.abs(d.x) * 0.82 : 1; return { r: (0.86 + k * 0.16) * flat, k: k * 1.15 - 0.12 } }, '#c33f63', '#ffb3b8'), skin, [s * 0.36, 0.2, 0], [0, s * 0.05, 0], [0.78, 0.86, 1.16])
    for (const s of [-1, 1]) add(g, sculpt(64, 80, (d) => { const k = Math.pow(Math.abs(Math.sin(d.y * 13)), 0.6); return { r: 0.93 + k * 0.07, k } }, '#a92f55', '#f58ea4'), skin, [s * 0.3, -0.56, -0.62], [0.3, 0, 0], [0.44, 0.34, 0.42])
    add(g, tube([[0, -0.35, -0.3], [0, -0.8, -0.36], [0, -1.18, -0.52]], 0.17), mat('#f58ea4')); add(g, ball(0.17), mat('#f58ea4'), [0, -1.18, -0.52])
    const spark = gold(); add(g, slab(outline(star(0.36, 0.13, 4), 0.04), 0.14, 0.028), spark, [1.12, 1.05, 0.5], [0, -0.2, 0]); add(g, slab(outline(star(0.21, 0.078, 4), 0.025), 0.1, 0.018), spark, [1.42, 0.62, 0.5], [0, -0.2, 0.2])
  },
  technology(g) {
    const alu = metal('#dfe5ee', 0.36), key = satin('#2a3242')
    add(g, box(2.7, 0.13, 1.8, 0.065), alu, [0, -0.72, 0.3]); add(g, box(2.34, 0.03, 0.86, 0.015), satin('#aeb8c8'), [0, -0.655, 0.06])
    for (let r = 0; r < 5; r++) { const n = r === 4 ? 5 : 12 - (r % 2), w = 2.28 / n; for (let i = 0; i < n; i++) { const wide = r === 4 && i === 2; add(g, box((r === 4 ? (wide ? 1.05 : 0.27) : w - 0.035), 0.05, 0.13, 0.022), i === n - 1 && r === 2 ? mat('#ff6d1f') : key, [r === 4 ? [-0.98, -0.68, 0, 0.68, 0.98][i]! : -1.14 + w * (i + 0.5), -0.63, -0.28 + r * 0.165]) } }
    add(g, box(0.86, 0.016, 0.48, 0.03), metal('#c5cedb', 0.25), [0, -0.652, 0.86])
    add(g, new CapsuleGeometry(0.055, 2.1, 8, 24), satin(INK), [0, -0.66, -0.58], [0, 0, PI / 2])
    const s = sub(g, [0, -0.64, -0.6], [-0.27, 0, 0])
    add(s, box(2.7, 1.78, 0.09, 0.045), alu, [0, 0.93, -0.02]); add(s, slab(outline([[-1.3, 0.09], [1.3, 0.09], [1.3, 1.77], [-1.3, 1.77]], 0.08), 0.03, 0.012), mat('#0d1424', { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06 }), [0, 0, 0.03])
    const line = (x: number, y: number, w: number, c: string) => add(s, box(w, 0.085, 0.03, 0.015), glow(c, 0.75), [-1.08 + x + w / 2, y, 0.055])
    ;([['#ff5fa2', 0.02], ['#ffd12e', 0.12], ['#c6fb3f', 0.22]] as const).forEach(([c, x]) => add(s, ball(0.035, 20), glow(c), [-1.08 + x, 1.62, 0.055]))
    const C = { p: '#ff5fa2', b: '#5db4ff', l: '#c6fb3f', w: '#e9f0ff', o: '#ff9d4d' }
    ;([[0, 1.4, 0.34, C.p], [0.4, 1.4, 0.62, C.b], [0.2, 1.22, 0.5, C.l], [0.76, 1.22, 0.3, C.w], [0.2, 1.04, 0.28, C.o], [0.54, 1.04, 0.74, C.w], [0.4, 0.86, 0.6, C.b], [1.06, 0.86, 0.24, C.p], [0.4, 0.68, 0.36, C.l], [0.2, 0.5, 0.54, C.w], [0, 0.32, 0.3, C.p]] as const).forEach(([x, y, w, c]) => line(x, y, w, c))
    const t = sub(s, [1.02, 1.2, 0.42], [0, -0.15, 0.06]); add(t, slab(outline([[-0.52, -0.38], [0.52, -0.38], [0.52, 0.38], [-0.52, 0.38]], 0.16), 0.16, 0.06), mat('#ff6d1f'))
    const w = mat('#ffffff'); for (const k of [-1, 1]) add(t, tube([[k * 0.17, 0.16, 0.1], [k * 0.33, 0, 0.1], [k * 0.17, -0.16, 0.1]], 0.04, 0), w); add(t, tube([[0.06, 0.18, 0.1], [-0.06, -0.18, 0.1]], 0.04), w)
  },
  data(g) {
    add(g, box(3, 0.2, 1.25, 0.1), mat(INK), [0, -1.08, 0])
    ;([[0.72, '#8ed2ff'], [1.16, '#2f7bff'], [1.5, '#ff6d1f'], [2.16, '#0f55d6']] as const).forEach(([h, c], i) => { add(g, box(0.52, h, 0.52, 0.15), mat(c), [-1.05 + i * 0.7, -0.98 + h / 2, 0]) })
    const au = gold(), T: V3[] = [[-1.2, 0.15, 0.5], [-0.5, 0.62, 0.5], [0.05, 0.5, 0.5], [0.98, 1.52, 0.5]]; add(g, tube(T, 0.065, 0.35), au)
    const h = sub(g, [1.07, 1.62, 0.5], [0, 0, -0.74]); add(h, lathe([[0, -0.1], [0.23, -0.1], [0, 0.32]], 0.05), au)
    for (const p of T.slice(0, 3)) { add(g, ball(0.13), mat('#ffffff'), p) }
    const pie = sub(g, [-1.02, 1.22, 0.1], [0, 0.3, 0]); ([[0.1, 2.5, '#ff5fa2', 0], [2.62, 1.5, '#ffffff', 0], [4.24, 1.94, '#2f7bff', 0.07]] as const).forEach(([a, len, c, o]) => { const s = new Shape(); s.absarc(0, 0, 0.56, a, a + len, false); s.absarc(0, 0, 0.27, a + len, a, true); add(pie, slab(s, 0.26, 0.05), mat(c), [Math.cos(a + len / 2) * o, Math.sin(a + len / 2) * o, 0]) })
  },
  science(g) {
    const liquid = mat('#ff2f86', { roughness: 0.16, clearcoat: 1, emissive: new Color('#ff2f86'), emissiveIntensity: 0.16 })
    add(g, lathe([[0, -1.21], [0.93, -1.21, 0.2], [1.02, -1.04, 0.1], [0.66, -0.26, 0], [0, -0.26, 0]], 0.1), liquid)
    add(g, lathe([[0, -0.262], [0.6, -0.262], [0.665, -0.235]], 0.02), mat('#ff86bb', { roughness: 0.2 }))
    ;([[0.26, -0.2, 0.3, 0.11], [-0.2, -0.19, 0.36, 0.08], [0.02, -0.2, 0.1, 0.13], [-0.32, -0.21, -0.05, 0.1], [0.4, -0.22, -0.05, 0.07]] as const).forEach(([x, y, z, r]) => add(g, ball(r, 32), mat('#ffa9cf', { roughness: 0.12, clearcoat: 1 }), [x, y, z]))
    add(g, lathe([[0, -1.3], [0.98, -1.3, 0.2], [1.1, -1.06, 0.14], [0.31, 0.5, 0.35], [0.29, 1.12], [0.4, 1.2], [0.4, 1.27], [0.27, 1.27]], 0.05, 96), glass())
    add(g, ring(0.35, 0.055), mat('#ffffff', { roughness: 0.1 }), [0, 1.23, 0], [PI / 2, 0, 0])
    const w = mat('#ffffff'); [0, 1, 2, 3].forEach((i) => { const y = -0.92 + i * 0.25, r = 1.06 - (y + 1.06) * 0.505 + 0.012; add(g, ring(r, 0.014, i % 2 ? 0.22 : 0.4), w, [0, y, 0], [PI / 2, 0, -PI / 2 - 0.75]) })
    add(g, ball(0.2), mat('#ff2f86', { clearcoat: 1, roughness: 0.14 }), [0.12, 1.66, 0]); add(g, ball(0.12), mat('#ffd12e', { clearcoat: 1, roughness: 0.14 }), [-0.2, 1.98, 0.05]); add(g, ball(0.08), mat('#0f55d6', { clearcoat: 1, roughness: 0.14 }), [0.16, 2.14, 0])
    add(g, ball(0.08, 30), mat('#ffd12e'), [0.05, 0.62, 0]); add(g, ball(0.06, 30), mat('#ff2f86'), [-0.08, 0.32, 0.08]); add(g, ball(0.09, 30), mat('#ffa9cf'), [0.12, 0.06, 0.1])
  },
  engineering(g) {
    const st = steel(), hub = mat(INK)
    const cog = (x: number, y: number, z: number, R: number, n: number, m: Material, win: number, turn: number) => { const k = sub(g, [x, y, z], [0, 0, turn]); add(k, slab(gear(R, n, R * 0.2, win), 0.42, 0.06), m); add(k, lathe([[0, -0.27], [R * 0.3, -0.27], [R * 0.3, 0.27], [0, 0.27]], 0.04), hub, [0, 0, 0], [PI / 2, 0, 0]); add(k, new CylinderGeometry(R * 0.17, R * 0.17, 0.66, 6), gold(), [0, 0, 0], [PI / 2, 0, 0]) }
    cog(-0.48, -0.28, 0, 1.08, 12, mat('#0f55d6'), 6, 0.05); cog(0.98, 0.8, 0, 0.72, 8, st, 0, 0.42); cog(0.98, -0.86, -0.02, 0.5, 6, mat('#ffd12e'), 0, 0.36)
    const s = outline([[-0.13, -0.95], [0.13, -0.95], [0.12, 0.55], [0.36, 0.72], [0.38, 1.12], [0.16, 1.26], [0.16, 0.92], [-0.16, 0.92], [-0.16, 1.26], [-0.38, 1.12], [-0.36, 0.72], [-0.12, 0.55]], 0.09)
    add(g, slab(s, 0.2, 0.06), steel(), [-0.62, -0.12, 0.52], [0, 0, 0.72], 1.12)
  },
  healthcare(g) {
    // A heart outline swept to a soft pillow: each ring is the outline shrunk towards a point, raised by a rounded profile
    const H = (t: number): XY => { const q = Math.sin(t); return [1.34 * Math.sign(q) * Math.pow(Math.abs(q), 2.1), (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.082 + 0.12] }
    const red = mat('#f3203f', { roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.12 })
    for (const side of [1, -1]) add(g, rings(44, 200, (i, j) => { const q = Math.sin((i / 44) * PI * 0.5), [x, y] = H((j / 200) * PI * 2); return [x * q, 0.12 + (y - 0.12) * q, side * 0.6 * Math.pow(Math.max(0, 1 - Math.pow(q, 2.3)), 0.56)] }, side > 0), red)
    add(g, slab(outline(plus(0.46, 0.155), 0.06), 0.26, 0.06), mat('#ffffff'), [0, 0.14, 0.58])
    const pill = (p: V3, r: V3, a: string, k: number) => { const q = sub(g, p, r, k), half = (m: Material, up: number) => add(q, lathe([[0.2, 0], [0.2, 0.26], [0.2, 0.5, 0.2], [0, 0.5]], 0.2), m, [0, 0, 0], [up ? 0 : PI, 0, 0]); half(mat(a, { clearcoat: 1 }), 1); half(mat('#ffffff', { clearcoat: 1 }), 0) }
    pill([1.38, 1.1, 0.35], [0.2, 0, -0.75], '#0f55d6', 0.92); pill([-1.32, -0.82, 0.5], [0, 0, 0.7], '#ffc21f', 0.8)
  },
  design(g) {
    const k = sub(g, [0.16, 0.2, 0], [0, 0, -0.62]), hex = (r: number): XY[] => Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * PI * 2) * r, Math.sin((i / 6) * PI * 2) * r])
    const body = new ExtrudeGeometry(outline(hex(0.38), 0.07), { depth: 1.95, bevelEnabled: false, curveSegments: 8 }); body.rotateX(-PI / 2); add(k, body, mat('#0f55d6', { clearcoat: 1, clearcoatRoughness: 0.14 }), [0, -0.75, 0], [0, 0.3, 0])
    add(k, lathe([[0, -1.52, 0], [0.11, -1.3, 0], [0.352, -0.72, 0.03], [0.3, -0.66], [0, -0.66]], 0.02), satin('#f2c791')); add(k, lathe([[0, -1.62], [0.03, -1.6], [0.124, -1.29, 0], [0, -1.29]], 0.02), mat(INK, { roughness: 0.3 }))
    add(k, lathe([[0, 1.18], [0.385, 1.18], [0.385, 1.27], [0.35, 1.3], [0.385, 1.33], [0.35, 1.38], [0.385, 1.43], [0.385, 1.52], [0, 1.52]], 0.02), gold()); add(k, lathe([[0, 1.5], [0.34, 1.5], [0.34, 1.86], [0, 1.86]], 0.13), satin('#ff6f9f'))
    add(g, tube([[-0.92, -1.18, 0.02], [-0.4, -1.42, 0.05], [0.05, -1.08, 0.05], [0.4, -1.42, 0.05], [0.86, -1.1, 0.05], [1.28, -1.36, 0.02]], 0.085), mat('#ff6d1f', { clearcoat: 1 })); add(g, ball(0.085), mat('#ff6d1f', { clearcoat: 1 }), [1.28, -1.36, 0.02])
  },
  performing(g) {
    const R = (a: number) => { const c = Math.cos(a), s = Math.sin(a); return s > 0 ? Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(s / 0.9, 3.2), -1 / 3.2) : Math.pow(Math.pow(Math.abs(c), 1.9) + Math.pow(-s / 1.36, 1.9), -1 / 1.9) }
    const Z = (x: number, y: number) => { const q = Math.min(1, Math.hypot(x, y) / R(Math.atan2(y, x))); return 0.62 * Math.pow(1 - Math.pow(q, 2.6), 0.55) }
    const shell = (side: number) => rings(40, 120, (i, j) => { const a = (j / 120) * PI * 2, q = Math.sin((i / 40) * PI * 0.5), x = Math.cos(a) * R(a) * q, y = Math.sin(a) * R(a) * q; return [x, y, side > 0 ? Z(x, y) : -0.13 * Math.sqrt(Math.max(0, 1 - q ** 6))] }, side < 0)
    // A patch that hugs the face: x runs across, lo and hi give its lower and upper edge
    const patch = (x0: number, x1: number, lo: (t: number) => number, hi: (t: number) => number) => { const N = 48, M = 10, p: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, x = x0 + (x1 - x0) * t, y = lo(t) + (hi(t) - lo(t)) * (j / M); p.push(x, y, Z(x, y) + 0.012) } for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, b, a + 1, b, b + 1, a + 1) } const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); b.setIndex(ix); b.computeVertexNormals(); return b }
    const arch = (t: number) => Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))
    const mask = (k: Group, face: Material, ink: Material, cheer: number, cheek?: Material) => {
      add(k, shell(1), face); add(k, shell(-1), face)
      for (const s of [-1, 1]) add(k, patch(s * 0.44 - 0.24, s * 0.44 + 0.24, (t) => 0.2 + (cheer > 0 ? arch(t) * 0.1 : -arch(t) * 0.1 + s * (0.5 - t) * -0.16), (t) => 0.2 + (cheer > 0 ? arch(t) * 0.31 : arch(t) * 0.12 + s * (0.5 - t) * -0.16)), ink)
      for (const s of [-1, 1]) { const y = (x: number) => 0.62 + (cheer > 0 ? 0.06 : -x * 0.16); add(k, tube([-0.24, 0, 0.24].map((d) => [s * 0.44 + d, y(d * s) + (d === 0 ? 0.07 : 0), Z(s * 0.44 + d, y(d * s) + (d === 0 ? 0.07 : 0)) + 0.012] as V3), 0.055), face) }
      add(k, patch(-0.52, 0.52, (t) => (cheer > 0 ? -0.36 - arch(t) * 0.5 : -0.78 + arch(t) * 0.14), (t) => (cheer > 0 ? -0.36 - arch(t) * 0.12 : -0.78 + arch(t) * 0.42)), ink)
      add(k, tube([[0, 0.3, Z(0, 0.3) - 0.04], [0, 0, Z(0, 0) + 0.04], [0, -0.14, Z(0, -0.14) + 0.05]], 0.1), face); add(k, ball(0.1, 30), face, [0, -0.14, Z(0, -0.14) + 0.05])
      if (cheek) for (const s of [-1, 1]) add(k, patch(s * 0.62 - 0.14, s * 0.62 + 0.14, (t) => -0.14 - arch(t) * 0.12, (t) => -0.14 + arch(t) * 0.12), cheek)
    }
    const dark = mat('#141b2b', { roughness: 0.5, side: DoubleSide })
    mask(sub(g, [0.66, 0.32, -0.55], [0, 0.12, -0.24], 0.96), mat('#ff6d1f', { roughness: 0.3, clearcoat: 1 }), dark, -1)
    mask(sub(g, [-0.5, -0.12, 0.3], [0, -0.06, 0.16]), mat('#fff8ec', { roughness: 0.28, clearcoat: 1 }), dark, 1, mat('#ff9dbf', { side: DoubleSide }))
    const au = gold(); add(g, slab(outline(star(0.32, 0.17), 0.05), 0.16, 0.035), au, [-1.5, 1.02, 0.4], [0, 0.2, 0.2]); add(g, slab(outline(star(0.22, 0.117), 0.035), 0.12, 0.026), au, [1.46, -0.92, 0.4], [0, 0, -0.3])
  },
  media(g) {
    const k = sub(g, [0, 0, 0], [0, 0, -0.5]), head = metal('#e6ebf2', 0.3); head.bumpMap = mesh(); head.bumpScale = 5; head.roughness = 0.34
    add(k, ball(0.62, 80), head, [0, 0.95, 0], [0, 0, 0], [1, 1.06, 1]); add(k, lathe([[0.58, 0.84], [0.66, 0.84], [0.67, 1.03], [0.58, 1.03]], 0.05), steel())
    add(k, lathe([[0, 0.24], [0.4, 0.24], [0.52, 0.42], [0.5, 0.52], [0, 0.52]], 0.05), mat(INK)); add(k, ring(0.43, 0.05), gold(), [0, 0.25, 0], [PI / 2, 0, 0])
    add(k, lathe([[0, -1.72], [0.22, -1.72], [0.25, -1.62], [0.27, -0.6, 0.4], [0.4, 0.14], [0.36, 0.24], [0, 0.24]], 0.07), mat('#0f55d6', { clearcoat: 1, clearcoatRoughness: 0.14 })); add(k, ring(0.25, 0.04), gold(), [0, -1.5, 0], [PI / 2, 0, 0])
    add(k, box(0.17, 0.42, 0.1, 0.05), mat(INK), [0, -0.22, 0.32], [-0.12, 0, 0]); add(k, box(0.11, 0.16, 0.1, 0.04), mat('#c6fb3f'), [0, -0.14, 0.36], [-0.12, 0, 0])
    const w = mat('#ff5fa2', { clearcoat: 1 }); for (const [r, a] of [[0.95, 1.1], [1.25, 0.95]] as const) add(k, ring(r, 0.06, a), w, [0, 0.95, 0], [0, 0, -a / 2 + 0.12])
  },
  business(g) {
    const k = sub(g, [0, 0, 0], [0, 0, -0.5]), white = mat('#fbfbff', { clearcoat: 1, clearcoatRoughness: 0.12 }), pink = mat('#e8246f', { clearcoat: 1, clearcoatRoughness: 0.12 }), hull = (y: number) => 0.62 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y - 0.02) / (y > 0.02 ? 1.72 : 2), 2.1)), 0.72)
    const cut = (a: number, b: number, n = 26, off = 0): XY[] => Array.from({ length: n + 1 }, (_, i) => { const y = a + ((b - a) * i) / n; return [hull(y) + off, y] })
    add(k, new LatheGeometry([[0, -0.98] as XY, ...cut(-0.98, 0.86)].map((p) => new Vector2(...p)), 80), white); add(k, new LatheGeometry([...cut(0.86, 1.72, 34, 0.012), [0, 1.74] as XY].map((p) => new Vector2(Math.max(0, p[0] - (p[1] > 1.7 ? 0.012 : 0)), p[1])), 80), pink)
    add(k, ring(hull(0.86) + 0.004, 0.035), gold(), [0, 0.86, 0], [PI / 2, 0, 0]); add(k, ring(hull(-0.72) + 0.004, 0.03), pink, [0, -0.72, 0], [PI / 2, 0, 0])
    add(k, ring(0.25, 0.07), gold(), [0, 0.32, hull(0.32) - 0.02], [-0.06, 0, 0]); add(k, ball(0.25), mat('#1a56d8', { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 }), [0, 0.32, hull(0.32) - 0.05], [0, 0, 0], [1, 1, 0.42]); add(k, ring(0.12, 0.04), gold(), [0, -0.24, hull(-0.24) - 0.005], [0.04, 0, 0]); add(k, ball(0.12), mat('#1a56d8', { roughness: 0.05, clearcoat: 1 }), [0, -0.24, hull(-0.24) - 0.02], [0, 0, 0], [1, 1, 0.45])
    const fin = outline([[-0.12, 0.42], [0.3, 0.2, 0.3], [0.62, -0.42, 0.2], [0.6, -0.86, 0.1], [0.24, -0.56, 0.2], [-0.12, -0.46]], 0.05)
    for (let i = 0; i < 4; i++) add(sub(k, [0, -0.5, 0], [0, (i * PI) / 2 + 0.42, 0]), slab(fin, 0.16, 0.07), pink, [0.48, 0, 0])
    add(k, lathe([[0, -0.94], [0.34, -0.94], [0.42, -1.2], [0.34, -1.2], [0.25, -1], [0, -1]], 0.03), metal('#6d7890', 0.3))
    add(k, lathe([[0, -2.05], [0.1, -1.84, 0.1], [0.31, -1.42, 0.2], [0.27, -1.08], [0, -1.08]], 0.1), glow('#ff7a1a', 0.7)); add(k, lathe([[0, -1.72], [0.07, -1.6, 0.05], [0.345, -1.3, 0.2], [0.3, -1.1], [0, -1.1]], 0.1), glow('#ffd12e', 0.8), [0, 0.02, 0], [0, 0, 0], [0.96, 1, 0.96])
    const puff = satin('#ffffff'); ([[-0.42, -2.02, 0.1, 0.24], [0.4, -2.08, 0, 0.27], [0, -2.3, 0.1, 0.32], [-0.2, -2.12, -0.2, 0.26], [0.72, -2.24, 0.05, 0.16], [-0.68, -2.26, 0.05, 0.14]] as const).forEach(([x, y, z, r]) => add(k, ball(r), puff, [x, y, z]))
  },
  finance(g) {
    const au = gold(), deep = mat('#ffab1a', { metalness: 0.3, roughness: 0.34, emissive: new Color('#ff8a00'), emissiveIntensity: 0.12 }), rim = (() => { const n = 44, pts: XY[] = []; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * PI * 2, r = i % 2 ? 0.66 : 0.635; pts.push([Math.cos(a) * r, Math.sin(a) * r]) } return slab(new Shape(pts.map((p) => new Vector2(...p))), 0.2, 0.03, 2) })(), face = lathe([[0, -0.012], [0.5, -0.012], [0.5, 0.012], [0, 0.012]], 0.01), lip = ring(0.53, 0.03), st = slab(outline(star(0.33, 0.155), 0.03), 0.07, 0.025)
    const coin = (p: V3, r: V3, k = 1) => { const c = sub(g, p, r, k); add(c, rim, au); for (const s of [1, -1]) { add(c, face, deep, [0, 0, s * 0.1], [PI / 2, 0, 0]); add(c, lip, au, [0, 0, s * 0.1]); add(c, st, au, [0, 0, s * 0.11]) } }
    const pile = (x: number, z: number, n: number) => { for (let i = 0; i < n; i++) coin([x + Math.sin(i * 2.3 + x) * 0.045, -1.1 + i * 0.205, z + Math.cos(i * 1.9) * 0.04], [PI / 2, 0, i * 0.4]) }
    pile(0.75, -0.15, 7); pile(-0.62, -0.3, 4); coin([-0.55, 0.5, -0.05], [0.1, 0.32, 0.12], 1.28); coin([0.12, -1.0, 0.86], [PI / 2 - 0.16, 0.1, 0]); coin([1.32, 1.12, 0.1], [0.3, -0.5, -0.4], 0.62)
  },
  policy(g) {
    const stone = satin('#fbf6ea'), shade = satin('#e6dcc8'), roof = mat('#0f55d6', { clearcoat: 0.8 }), au = gold()
    ;[[3, -1.32], [2.76, -1.17], [2.52, -1.02]].forEach(([w, y], i) => add(g, box(w!, 0.16, 1.9 - i * 0.2, 0.035), i % 2 ? shade : stone, [0, y!, 0.05]))
    add(g, box(2.02, 1.15, 0.9, 0.03), shade, [0, -0.38, -0.12]); add(g, slab(outline([[-0.2, 0], [0.2, 0], [0.2, 0.62, 0.2], [-0.2, 0.62, 0.2]], 0.01), 0.05, 0.015), mat(INK), [0, -0.94, 0.35])
    const col = lathe([[0, -0.94], [0.2, -0.94], [0.2, -0.86], [0.145, -0.8], [0.13, 0.0, 0.5], [0.12, 0.02], [0.19, 0.1], [0.19, 0.18], [0, 0.18]], 0.025, 40)
    for (const x of [-0.98, -0.59, 0.59, 0.98, -0.3, 0.3]) add(g, col, stone, [x * 1.02, 0, 0.62])
    add(g, box(2.52, 0.2, 1.62, 0.04), stone, [0, 0.27, 0.05]); add(g, slab(outline([[-1.34, 0], [1.34, 0], [0, 0.62]], 0.05), 1.6, 0.05), roof, [0, 0.37, 0.05]); add(g, slab(outline([[-0.98, 0.07], [0.98, 0.07], [0, 0.5]], 0.03), 0.06, 0.02), stone, [0, 0.38, 0.86]); add(g, slab(outline(star(0.125, 0.055), 0.01), 0.06, 0.02), au, [0, 0.6, 0.9])
    add(g, lathe([[0, 0.7], [0.62, 0.7], [0.62, 0.8], [0.54, 0.84], [0.54, 1.12], [0.6, 1.16], [0.6, 1.22], [0, 1.22]], 0.02), stone, [0, 0, -0.1]); for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; add(g, box(0.09, 0.26, 0.05, 0.02), mat('#8ed2ff'), [Math.cos(a) * 0.54, 0.98, -0.1 + Math.sin(a) * 0.54], [0, -a + PI / 2, 0]) }
    add(g, new SphereGeometry(0.55, 64, 32, 0, PI * 2, 0, PI / 2), roof, [0, 1.2, -0.1], [0, 0, 0], [1, 1.02, 1]); for (let i = 0; i < 6; i++) add(g, ring(0.555, 0.014, PI), au, [0, 1.2, -0.1], [0, (i * PI) / 6, 0])
    add(g, lathe([[0, 1.74], [0.1, 1.74], [0.08, 1.88], [0, 1.9]], 0.02), au, [0, 0, -0.1]); add(g, new CylinderGeometry(0.02, 0.02, 0.72, 16), au, [0, 2.2, -0.1])
    const flag = new ExtrudeGeometry(outline([[0, 0], [0.56, 0], [0.56, 0.34], [0, 0.34]], 0.02), { depth: 0.025, bevelEnabled: false, steps: 1 }); add(g, flag, mat('#ff6d1f', { side: DoubleSide }), [0.02, 2.2, -0.1])
  },
  environment(g) {
    const n3 = (d: Vector3, f: number, s: number) => Math.sin(d.x * f + s) * Math.sin(d.y * f * 1.1 + s * 2) + Math.sin(d.z * f * 0.9 + s * 3) * Math.sin(d.x * f * 1.3 + 1)
    const leaf = painted({ roughness: 0.62, clearcoat: 0.15 }), clump = (p: V3, r: number, s: number) => add(g, sculpt(150, 100, (d) => { const a = Math.abs(n3(d, 5.2, s)), b = Math.abs(n3(d, 11, s + 2)); return { r: 0.86 + Math.pow(a, 0.5) * 0.1 + Math.pow(b, 0.5) * 0.07, k: 0.12 + d.y * 0.36 + Math.sqrt(a) * 0.36 + Math.sqrt(b) * 0.28 } }, '#0b5b34', '#58d364'), leaf, p, [s, s * 2, 0], r)
    clump([0, 0.78, 0], 0.86, 1); clump([-0.68, 0.36, 0.14], 0.6, 2); clump([0.7, 0.42, 0.06], 0.62, 3); clump([0.16, 1.4, -0.05], 0.56, 4); clump([0.08, 0.3, 0.52], 0.5, 5)
    const bark = satin('#8b5128'); add(g, lathe([[0, -1.2], [0.42, -1.2, 0.2], [0.2, -0.86, 0.3], [0.15, 0.3], [0, 0.3]], 0.1), bark); add(g, tube([[0, -0.45, 0], [0.24, -0.16, 0.06], [0.46, 0.16, 0.08]], 0.075), bark); add(g, tube([[0, -0.3, 0], [-0.22, -0.06, 0.06], [-0.42, 0.16, 0.08]], 0.07), bark)
    const isle = (hi: string, lo: string, f: (d: Vector3) => number) => sculpt(84, 44, (d) => { const w = f(d); return { r: w, k: 0.55 + n3(d, 7, 1) * 0.35 } }, lo, hi)
    add(g, isle('#63d957', '#2f9e46', (d) => 1 + n3(d, 5, 2) * 0.025), leaf, [0, -1.17, 0], [0, 0, 0], [1.26, 0.2, 1.14]); add(g, isle('#a5653a', '#6f3c1e', (d) => 1 + n3(d, 6, 4) * 0.07), painted({ roughness: 0.8, clearcoat: 0 }), [0, -1.5, 0], [0, 0, 0], [1.1, 0.42, 1])
    const pet = satin('#ffffff'), eye = mat('#ffc21f'); ([[-0.6, -0.98, 0.56], [0.52, -0.98, 0.66], [0.84, -1.0, 0.16]] as V3[]).forEach((p, i) => { const f = sub(g, p, [0.35, i * 0.3, 0], 1.15); for (let j = 0; j < 5; j++) { const a = (j / 5) * PI * 2; add(f, ball(0.07, 20), pet, [Math.cos(a) * 0.09, 0.02, Math.sin(a) * 0.09].map((v) => v) as V3, [0, 0, 0], [1, 0.5, 1]) } add(f, ball(0.055, 20), eye, [0, 0.05, 0]) })
    const apple = mat('#f3203f', { clearcoat: 1 }); ([[-0.62, 0.5, 0.72], [0.42, 0.62, 0.8], [0.86, 0.22, 0.6], [-0.14, 1.12, 0.74], [0.3, 1.62, 0.46]] as V3[]).forEach((p) => add(g, ball(0.115, 30), apple, p))
  },
  education(g) {
    const pages = painted({ roughness: 0.8, clearcoat: 0 }), au = gold()
    const book = (y: number, turn: number, c: string, w: number, h: number, d: number) => {
      const k = sub(g, [0, y, 0], [0, turn, 0]), cover = mat(c, { roughness: 0.42 }), hw = w / 2
      const s = new Shape(soften([[hw, h / 2], [-hw, h / 2, 0], [-hw - 0.13, 0, 0.2], [-hw, -h / 2, 0], [hw, -h / 2], [hw, -h / 2 + 0.055], [-hw + 0.04, -h / 2 + 0.055], [-hw + 0.04, h / 2 - 0.055], [hw, h / 2 - 0.055]], 0.02, true)); add(k, slab(s, d, 0.018, 3), cover)
      const pg = new RoundedBoxGeometry(w - 0.12, h - 0.1, d - 0.12, 2, 0.02), n = pg.attributes.position!.count, col = new Float32Array(n * 3).fill(0.95); pg.setAttribute('color', new BufferAttribute(col, 3)); add(k, pg, pages, [0.02, 0, 0])
      const line = satin('#d9cfbb'); for (let i = 1; i < 6; i++) { const yy = -h / 2 + 0.05 + (i * (h - 0.1)) / 6; add(k, box(w - 0.13, 0.008, 0.01, 0.003), line, [0.02, yy, d / 2 - 0.058]); add(k, box(0.01, 0.008, d - 0.13, 0.003), line, [hw - 0.038, yy, 0]) }
      for (const z of [-0.36, 0.36]) add(k, box(0.03, h * 0.72, 0.05, 0.012), au, [-hw - 0.075, 0, z * d], [0, 0, 0])
    }
    book(-1.18, 0.12, '#0f55d6', 2.3, 0.42, 1.6); book(-0.78, -0.16, '#fff3dc', 2.1, 0.34, 1.5); book(-0.41, 0.1, '#ff5fa2', 2.15, 0.36, 1.45)
    add(g, new TubeGeometry(new CatmullRomCurve3([new Vector3(0.5, -0.78, 0.7), new Vector3(0.52, -0.8, 0.94), new Vector3(0.54, -1.1, 0.98)]), 20, 0.035, 8), mat('#ffc21f'))
    const k = sub(g, [0.02, 0.32, 0], [0.16, 0.62, 0.07]), felt = satin('#1f2a44'); add(k, lathe([[0, -0.42], [0.6, -0.42], [0.56, 0.02], [0, 0.02]], 0.05), felt); add(k, ring(0.595, 0.03), au, [0, -0.38, 0], [PI / 2, 0, 0]); add(k, box(2, 0.11, 2, 0.05), felt, [0, 0.08, 0]); add(k, lathe([[0, 0.12], [0.1, 0.12], [0.08, 0.2], [0, 0.21]], 0.03), au)
    add(k, tube([[0, 0.17, 0], [0.5, 0.165, 0.5], [0.96, 0.16, 0.96], [1.04, 0.02, 1.04], [1.05, -0.36, 1.05]], 0.028, 0.3), au); add(k, ball(0.075), au, [1.05, -0.4, 1.05]); add(k, lathe([[0, -0.86], [0.12, -0.86], [0.1, -0.6], [0.05, -0.44], [0, -0.44]], 0.02, 28), satin('#ffc21f'), [1.05, 0, 1.05])
  },
  travel(g) {
    const k = sub(g, [0, 0, 0], [0.5, -0.72, 0.3]), white = mat('#fbfcff', { clearcoat: 1, clearcoatRoughness: 0.1 }), or = mat('#ff5a12', { clearcoat: 1, clearcoatRoughness: 0.12 }), dark = mat('#13203a', { roughness: 0.1, clearcoat: 1 })
    const f = lathe([[0, -1.92], [0.1, -1.88], [0.3, -1.4, 0.4], [0.5, -0.7, 0.5], [0.52, 0.8, 0.7], [0.42, 1.4, 0.35], [0, 1.68]], 0.1, 72); f.rotateZ(-PI / 2); add(k, f, white)
    const flat = (pts: (XY | V3)[], t: number, m: Material, p: V3, r: V3) => add(k, slab(outline(pts, 0.05), t, t * 0.46, 6), m, p, r)
    for (const s of [1, -1]) {
      flat([[0.66, 0], [-0.46, 0], [-0.98, 1.85 * s, 0.12], [-0.5, 1.9 * s, 0.16]], 0.15, white, [0.1, -0.13, 0], [PI / 2, 0, 0]); flat([[-0.18, 0, 0.02], [-0.7, 0, 0.02], [-0.98, 0.93 * s, 0.12], [-0.5, 0.98 * s, 0.16]], 0.17, or, [0.1, -0.13, s * 0.92], [PI / 2, 0, 0])
      flat([[0.3, 0], [-0.24, 0], [-0.5, 0.86 * s, 0.1], [-0.18, 0.9 * s, 0.12]], 0.12, or, [-1.52, 0.06, 0], [PI / 2, 0, 0]); 
      const e = lathe([[0.13, 0.4], [0.2, 0.42], [0.23, 0.3], [0.21, -0.2, 0.2], [0.11, -0.44], [0, -0.44]], 0.04, 48); e.rotateZ(-PI / 2); add(k, e, or, [0.5, -0.4, s * 0.84]); const inl = lathe([[0.17, 0.3], [0.17, 0.33], [0, 0.33]], 0.01, 40); inl.rotateZ(-PI / 2); add(k, inl, dark, [0.5, -0.4, s * 0.84]); add(k, ball(0.05, 24), steel(), [0.84, -0.4, s * 0.84]); add(k, box(0.34, 0.2, 0.05, 0.02), white, [0.36, -0.24, s * 0.84])
      for (let i = 0; i < 9; i++) add(k, ball(0.068, 20), dark, [0.8 - i * 0.2, 0.15, s * (i > 7 ? 0.455 : 0.485)], [s * -0.3, 0, 0], [0.85, 1.15, 0.3])
    }
    flat([[0.48, 0], [-0.3, 0], [-0.52, 1.0, 0.1], [-0.06, 1.0, 0.16]], 0.14, or, [-1.4, 0.24, 0], [0, 0, 0])
    const shield = new SphereGeometry(0.52, 48, 20, PI - 0.95, 1.9, 0.8, 0.42); add(k, shield, dark, [0.92, 0.03, 0], [0, 0, 0], [1.36, 1.02, 1])
  },
}

/** Each model is built once, then shared: clones reuse the same geometry and materials. */
const built = new Map<string, Group>()
function build(category: string) {
  let g = built.get(category)
  if (!g) { g = new Group(); (MODELS[category] ?? MODELS.data!)(g); built.set(category, g) }
  return g.clone()
}
export default function FieldModel({ category }: { category: string }) {
  const g = useMemo(() => build(category), [category])
  return <primitive object={g} dispose={null} />
}
