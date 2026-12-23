import { useEffect, useRef } from 'react'
import { Mesh, Program, Renderer, Triangle } from 'ogl'

const frag = `precision highp float;
uniform float t, n; uniform vec2 r, m, v; varying vec2 vUv;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*no(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a *= .5; } return s; }
float dens(vec2 p){
  vec2 q = vec2(p.x*1.25 + t*.022, p.y*2.5);
  float d = fbm(q + .35*fbm(q*1.7 - t*.03));
  float shape = no(vec2(p.x*.85 + t*.022 + 4., p.y*1.7 + 9.));
  return smoothstep(.47, .69, d*.72 + shape*.4);
}
void main(){
  float asp = r.x/r.y; vec2 p = vec2(vUv.x*asp, vUv.y), c = vec2(m.x*asp, m.y), to = p - c;
  float hole = exp(-dot(to,to)*17.); // the pointer parts the cloud and drags it along
  p -= normalize(to + 1e-4)*hole*.12 + v*hole*.5;
  float d = dens(p)*(1. - hole*.8);
  float lit = clamp(d - dens(p + vec2(.05,.09))*.75, 0., 1.);
  vec3 day = mix(vec3(.74,.85,.97), vec3(1.), .45 + lit), nt = mix(vec3(.2,.27,.55), vec3(.56,.63,.95), lit);
  float a = d * mix(.94, .42, n) * smoothstep(.0,.16,vUv.y+.05);
  gl_FragColor = vec4(mix(day, nt, n)*a, a);
}`
const vert = `attribute vec2 uv, position; varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }`

/** Living clouds that open around the pointer. Gives up quietly (`onFail`) where the graphics are missing or slow. */
export default function CloudShader({ night, onReady, onFail }: { night: boolean; onReady: () => void; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null), dark = useRef(night), cb = useRef({ onReady, onFail })
  useEffect(() => { dark.current = night }, [night])
  useEffect(() => {
    const el = box.current!, host = el.closest<HTMLElement>('.sky')!
    let renderer: Renderer
    try { renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: 0.5, depth: false }) } catch { cb.current.onFail(); return }
    const gl = renderer.gl, u = { t: { value: Math.random() * 60 }, n: { value: dark.current ? 1 : 0 }, r: { value: [1, 1] }, m: { value: [-1, -1] }, v: { value: [0, 0] } }
    const program = new Program(gl, { vertex: vert, fragment: frag, uniforms: u, transparent: true, depthTest: false }), mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
    el.appendChild(gl.canvas)
    const size = () => { renderer.setSize(el.clientWidth, el.clientHeight); gl.canvas.style.cssText = 'width:100%;height:100%;display:block'; u.r.value = [el.clientWidth, el.clientHeight] }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    let tx = -1, ty = -1, raf = 0, last = 0, on = false, frames = 0, slow = 0
    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; if (u.m.value[0]! < 0) u.m.value = [tx, ty] }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(now - last, 100); last = now
      if (++frames > 20 && frames < 110) { if (dt > 42) slow++; if (slow > 45) { cb.current.onFail(); return } }
      const [mx, my] = u.m.value as [number, number], k = 1 - Math.exp(-dt / 130), dx = (tx - mx) * k, dy = (ty - my) * k
      u.m.value = [mx + dx, my + dy]; u.v.value = [u.v.value[0]! * 0.92 + dx * 0.6, u.v.value[1]! * 0.92 + dy * 0.6]
      u.t.value += dt / 1000; u.n.value += ((dark.current ? 1 : 0) - u.n.value) * 0.05
      renderer.render({ scene: mesh })
      if (frames === 2) cb.current.onReady()
    }
    const io = new IntersectionObserver(([e]) => { const v = !!e?.isIntersecting; if (v === on) return; on = v; if (v) { last = performance.now(); raf = requestAnimationFrame(tick) } else cancelAnimationFrame(raf) })
    io.observe(el); host.addEventListener('pointermove', move, { passive: true })
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); host.removeEventListener('pointermove', move); gl.canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext() }
  }, [])
  return <div ref={box} className="absolute inset-0" />
}
