// Renders the still pictures in public/objects. Run vite, open /tools/render/?f=law and save the canvas with a transparent background.
import { createRoot } from 'react-dom/client'
import ObjectScene from '../../src/components/three/ObjectScene'
import { objectColor } from '../../src/lib/tones'
const f = new URLSearchParams(location.search).get('f') ?? 'law'
createRoot(document.getElementById('r')!).render(<ObjectScene field={f} color={objectColor(f)} still onReady={() => setTimeout(() => { document.title = 'ready' }, 300)} />)
