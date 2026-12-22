import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, PresentationControls } from '@react-three/drei'
import type { Group } from 'three'
import { lineOf } from '../../lib/lines'
import Lights from './Lights'
import FieldModel from './objects'

function Turn({ category, still }: { category: string; still: boolean }) {
  const g = useRef<Group>(null)
  const born = useRef<number | null>(null)
  useFrame(({ clock }) => {
    if (!g.current || still) return
    born.current ??= clock.elapsedTime
    const t = clock.elapsedTime - born.current, k = 1 - Math.pow(1 - Math.min(1, t / 0.9), 4)
    g.current.scale.setScalar(k)
    g.current.rotation.y = -0.35 + (1 - k) * -3.4 + Math.sin(t * 0.5) * 0.28
  })
  return <group ref={g} rotation={[0, -0.35, 0]}><FieldModel category={category} color={lineOf(category).bright} /></group>
}

export default function FieldScene({ category, running, still }: { category: string; running: boolean; still: boolean }) {
  return (
    <Canvas flat dpr={[1, 1.75]} camera={{ position: [0, 0.4, 8.6], fov: 30 }} frameloop={still ? 'demand' : running ? 'always' : 'never'} gl={{ antialias: true, alpha: true }} style={{ touchAction: 'pan-y' }}>
      <Lights intensity={0.72} />
      <PresentationControls global={false} cursor snap speed={1.6} polar={[-0.5, 0.5]} azimuth={[-Infinity, Infinity]}>
        <Float enabled={!still} speed={1.6} rotationIntensity={0.25} floatIntensity={0.5}>
          <Turn key={category} category={category} still={still} />
        </Float>
      </PresentationControls>
    </Canvas>
  )
}
