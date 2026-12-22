import { Environment, Lightformer } from '@react-three/drei'

/** Soft studio light, generated on the GPU: no HDR file to fetch. */
export default function Lights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.5 * intensity} />
      <directionalLight position={[4, 6, 5]} intensity={2 * intensity} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.5 * intensity} position={[0, 4, 3]} scale={[8, 3, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.6 * intensity} position={[-5, 1, 2]} scale={[2, 6, 1]} rotation-y={Math.PI / 2} />
        <Lightformer intensity={1.2 * intensity} position={[5, 0, 1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} />
      </Environment>
    </>
  )
}
