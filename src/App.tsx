import { useMemo } from 'react'
import { Download, Layers, Play, RotateCcw, Sparkles, Wand2, Zap } from 'lucide-react'
import { create } from 'zustand'
import './App.css'

type NodeKind = 'source' | 'effect' | 'screen' | 'layer' | 'utility'

type StudioNode = {
  id: string
  title: string
  subtitle: string
  kind: NodeKind
  x: number
  y: number
  w?: number
  preview: 'robot' | 'photo' | 'metal' | 'waves' | 'blur' | 'grain' | 'gradient' | 'paper' | 'layer' | 'poster' | 'ink'
  params: string[]
}

type GraphExample = {
  id: string
  name: string
  label: string
  description: string
  palette: string[]
  renderMode: string
  nodes: StudioNode[]
  edges: [string, string][]
}

const examples: GraphExample[] = [
  {
    id: 'robot-lithograph',
    name: 'Robot Lithograph',
    label: '3-color halftone print',
    description: 'A close copy of the reference: large preview, Japanese-inspired panels, connected image/effect/screen/layer graph.',
    palette: ['#2879a9', '#f07b45', '#fff8df', '#24211c'],
    renderMode: 'WEBGPU',
    nodes: [
      { id: 'src', title: 'SDFテキスト', subtitle: 'source · mesh pass', kind: 'source', x: 18, y: 18, preview: 'robot', params: ['shape: capsule robot', 'fit: 300dpi'] },
      { id: 'geo', title: '照明', subtitle: 'normal + contour', kind: 'effect', x: 218, y: 25, preview: 'metal', params: ['rim: warm', 'edge: 0.62'] },
      { id: 'mono', title: '× スクリーン', subtitle: 'threshold mapper', kind: 'screen', x: 418, y: 30, preview: 'ink', params: ['angle: 38°', 'dot: stochastic'] },
      { id: 'stripes', title: 'エフェクト', subtitle: 'linear shader', kind: 'effect', x: 0, y: 160, preview: 'photo', params: ['freq: 14', 'contrast: 0.7'] },
      { id: 'marble', title: 'エフェクト', subtitle: 'flow noise', kind: 'effect', x: 190, y: 160, preview: 'waves', params: ['octaves: 5', 'curl: 0.31'] },
      { id: 'fog', title: 'エフェクト', subtitle: 'soft mask', kind: 'effect', x: 380, y: 160, preview: 'blur', params: ['spread: 22px', 'mix: screen'] },
      { id: 'grain', title: '× スクリーン', subtitle: 'blue-noise', kind: 'screen', x: 570, y: 160, preview: 'grain', params: ['seed: 9142', 'density: 76%'] },
      { id: 'ramp', title: 'パレット', subtitle: 'duotone ramp', kind: 'utility', x: 128, y: 302, preview: 'gradient', params: ['cyan', 'orange', 'paper'] },
      { id: 'layers', title: 'レイヤー', subtitle: 'print compositor', kind: 'layer', x: 750, y: 56, w: 168, preview: 'layer', params: ['paper: warm', 'plates: 3', 'misregister: 2px'] },
    ],
    edges: [['src', 'geo'], ['geo', 'mono'], ['mono', 'layers'], ['stripes', 'marble'], ['marble', 'fog'], ['fog', 'grain'], ['grain', 'layers'], ['ramp', 'layers']],
  },
  {
    id: 'poster-scan',
    name: 'Poster Scanner',
    label: 'risograph portrait',
    description: 'A posterized portrait pipeline with paper texture, ink bleed, screen angles, and final layer split.',
    palette: ['#123a55', '#e94d6a', '#ffd66b', '#f7edd2'],
    renderMode: 'WEBGL2',
    nodes: [
      { id: 'photo', title: 'PHOTO INPUT', subtitle: 'portrait bitmap', kind: 'source', x: 20, y: 24, preview: 'poster', params: ['crop: 4:5', 'levels: 6'] },
      { id: 'paper', title: 'PAPER GRAIN', subtitle: 'scan texture', kind: 'utility', x: 20, y: 176, preview: 'paper', params: ['fiber: heavy', 'age: 18%'] },
      { id: 'posterize', title: 'POSTERIZE', subtitle: 'tone buckets', kind: 'effect', x: 230, y: 42, preview: 'gradient', params: ['steps: 4', 'gamma: 1.18'] },
      { id: 'bleed', title: 'INK BLEED', subtitle: 'wet edge blur', kind: 'effect', x: 430, y: 42, preview: 'blur', params: ['radius: 3.2', 'jitter: 0.4'] },
      { id: 'screenA', title: 'CYAN SCREEN', subtitle: '45° plate', kind: 'screen', x: 620, y: 22, preview: 'grain', params: ['dot: 0.82', 'angle: 45°'] },
      { id: 'screenB', title: 'MAGENTA SCREEN', subtitle: '15° plate', kind: 'screen', x: 620, y: 188, preview: 'waves', params: ['dot: 0.58', 'angle: 15°'] },
      { id: 'out', title: 'PRINT STACK', subtitle: '4 layers', kind: 'layer', x: 782, y: 92, w: 136, preview: 'layer', params: ['knockout: on', 'paper blend: multiply'] },
    ],
    edges: [['photo', 'posterize'], ['paper', 'posterize'], ['posterize', 'bleed'], ['bleed', 'screenA'], ['bleed', 'screenB'], ['screenA', 'out'], ['screenB', 'out'], ['paper', 'out']],
  },
  {
    id: 'terrain-map',
    name: 'Topographic Noise',
    label: 'contour shader study',
    description: 'Turns procedural noise into elevation bands, contour lines, and an architectural print preview.',
    palette: ['#20312c', '#65a889', '#f0d16b', '#fbf3de'],
    renderMode: 'WGSL',
    nodes: [
      { id: 'noise', title: 'FRACTAL NOISE', subtitle: 'terrain field', kind: 'source', x: 18, y: 60, preview: 'waves', params: ['octaves: 7', 'scale: 2.4'] },
      { id: 'slope', title: 'SLOPE NORMAL', subtitle: 'gradient map', kind: 'effect', x: 230, y: 20, preview: 'metal', params: ['dx/dy', 'shade: soft'] },
      { id: 'contour', title: 'CONTOURS', subtitle: 'isolines', kind: 'screen', x: 430, y: 25, preview: 'ink', params: ['interval: 0.055', 'line: 1.4px'] },
      { id: 'mist', title: 'ATMOS MASK', subtitle: 'depth haze', kind: 'effect', x: 230, y: 190, preview: 'blur', params: ['falloff: north', 'opacity: 23%'] },
      { id: 'color', title: 'MAP PALETTE', subtitle: 'elevation ramp', kind: 'utility', x: 430, y: 190, preview: 'gradient', params: ['forest', 'sand', 'paper'] },
      { id: 'print', title: 'FINAL PLATE', subtitle: 'map edition', kind: 'layer', x: 650, y: 96, preview: 'layer', params: ['registration: tight', 'paper: cotton'] },
    ],
    edges: [['noise', 'slope'], ['slope', 'contour'], ['noise', 'mist'], ['contour', 'print'], ['mist', 'print'], ['color', 'print']],
  },
]

type Store = {
  active: string
  setActive: (id: string) => void
  intensity: number
  setIntensity: (n: number) => void
  animate: boolean
  setAnimate: (v: boolean) => void
}

const useStudio = create<Store>((set) => ({
  active: examples[0].id,
  setActive: (active) => set({ active }),
  intensity: 78,
  setIntensity: (intensity) => set({ intensity }),
  animate: true,
  setAnimate: (animate) => set({ animate }),
}))

function nodeColor(kind: NodeKind) {
  return {
    source: '#e9d8b6',
    effect: '#efe8d6',
    screen: '#f7f1df',
    layer: '#fffaf0',
    utility: '#f1e5c6',
  }[kind]
}

function NodePreview({ type, palette }: { type: StudioNode['preview']; palette: string[] }) {
  const [a, b, c, d] = palette
  if (type === 'robot') return <div className="mini robot-mini"><span /><b /><i /></div>
  if (type === 'poster') return <div className="mini poster-mini"><span /><b /><i /></div>
  if (type === 'metal') return <div className="mini metal-mini" />
  if (type === 'waves') return <div className="mini waves-mini" />
  if (type === 'blur') return <div className="mini blur-mini" />
  if (type === 'grain') return <div className="mini grain-mini" />
  if (type === 'paper') return <div className="mini paper-mini" />
  if (type === 'ink') return <div className="mini ink-mini" />
  if (type === 'layer') return <div className="mini layer-mini" style={{ background: `linear-gradient(135deg, ${a}, ${b}, ${c})` }} />
  return <div className="mini gradient-mini" style={{ background: `linear-gradient(90deg, ${a}, ${b}, ${c}, ${d})` }} />
}

function getNode(nodes: StudioNode[], id: string) {
  return nodes.find((n) => n.id === id)!
}

function EdgeLayer({ graph }: { graph: GraphExample }) {
  return (
    <svg className="edges" viewBox="0 0 940 430" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="shadow"><feDropShadow dx="0" dy="1" stdDeviation="1" floodOpacity=".22" /></filter>
      </defs>
      {graph.edges.map(([from, to], i) => {
        const a = getNode(graph.nodes, from)
        const b = getNode(graph.nodes, to)
        const aw = a.w ?? 190
        const x1 = a.x + aw
        const y1 = a.y + 58
        const x2 = b.x
        const y2 = b.y + 58
        const mid = Math.max(55, Math.abs(x2 - x1) * 0.48)
        return <path key={`${from}-${to}`} d={`M ${x1} ${y1} C ${x1 + mid} ${y1}, ${x2 - mid} ${y2}, ${x2} ${y2}`} className={`edge edge-${i % 4}`} filter="url(#shadow)" />
      })}
    </svg>
  )
}

function GraphCanvas({ graph }: { graph: GraphExample }) {
  return (
    <section className="graph-card">
      <div className="graph-toolbar">
        <span>node graph</span>
        <span>{graph.nodes.length} nodes</span>
        <span>{graph.edges.length} links</span>
      </div>
      <div className="graph-stage">
        <EdgeLayer graph={graph} />
        {graph.nodes.map((node) => (
          <article key={node.id} className={`node node-${node.kind}`} style={{ left: node.x, top: node.y, width: node.w ?? 170, backgroundColor: nodeColor(node.kind) }}>
            <div className="node-title"><span>{node.title}</span><em>{node.kind}</em></div>
            <NodePreview type={node.preview} palette={graph.palette} />
            <div className="node-subtitle">{node.subtitle}</div>
            <div className="node-params">{node.params.map((p) => <small key={p}>{p}</small>)}</div>
            <span className="port port-in" /><span className="port port-out" />
          </article>
        ))}
      </div>
    </section>
  )
}

function LithoPreview({ graph }: { graph: GraphExample }) {
  const { intensity, animate } = useStudio()
  const [a, b, c, d] = graph.palette
  const seed = graph.id.length * 17
  const dots = useMemo(() => Array.from({ length: 210 }, (_, i) => ({
    left: (Math.sin(i * 12.989 + seed) * 43758.5453 % 1 + 1) % 1 * 100,
    top: (Math.sin(i * 78.233 + seed) * 19341.13 % 1 + 1) % 1 * 100,
    s: 1 + ((i * 7) % 9) / 4,
    opacity: .16 + ((i * 13) % 9) / 14,
  })), [graph.id, seed])
  return (
    <section className="preview-panel">
      <div className="preview-topline">
        <span>プレビュー</span>
        <strong>{graph.renderMode}</strong>
      </div>
      <div className={`artboard ${animate ? 'is-animated' : ''}`} style={{ ['--a' as string]: a, ['--b' as string]: b, ['--c' as string]: c, ['--d' as string]: d, ['--intensity' as string]: intensity }}>
        <div className="crop-lines" />
        {dots.map((dot, i) => <i key={i} className="dot" style={{ left: `${dot.left}%`, top: `${dot.top}%`, width: dot.s, height: dot.s, opacity: dot.opacity }} />)}
        <div className={`hero-shape hero-${graph.id}`}>
          <span className="part p1" /><span className="part p2" /><span className="part p3" /><span className="part p4" /><span className="part p5" />
        </div>
        <div className="print-noise" />
      </div>
      <details open><summary>カメラ</summary><p>orthographic · 300dpi · 1810 × 1252 px</p></details>
      <details><summary>ドキュメント</summary><p>{graph.description}</p></details>
    </section>
  )
}

function Inspector({ graph }: { graph: GraphExample }) {
  const { intensity, setIntensity, animate, setAnimate } = useStudio()
  return (
    <aside className="inspector">
      <div className="panel-heading"><Layers size={18} /> Layers</div>
      {['paper stock', 'cyan plate', 'warm ink', 'black keyline'].map((name, i) => (
        <div className="layer-row" key={name}><span style={{ background: graph.palette[i] }} /> <b>{name}</b><em>{i === 0 ? 'multiply' : 'screen'}</em></div>
      ))}
      <div className="panel-heading"><Wand2 size={18} /> Compiler</div>
      <label className="control">Halftone density <strong>{intensity}%</strong><input type="range" min="20" max="100" value={intensity} onChange={(e) => setIntensity(Number(e.target.value))} /></label>
      <button className="big-button" onClick={() => setAnimate(!animate)}>{animate ? <RotateCcw size={18} /> : <Play size={18} />} {animate ? 'Pause preview' : 'Animate preview'}</button>
      <div className="shader-box"><code>{`fn compile(graph) -> ${graph.renderMode.toLowerCase()}_shader {\n  sample → screen → plates → paper\n}`}</code></div>
    </aside>
  )
}

export default function App() {
  const { active, setActive } = useStudio()
  const graph = examples.find((e) => e.id === active) ?? examples[0]
  return (
    <main className="app-shell">
      <header className="hero-header">
        <div>
          <p className="eyebrow"><Sparkles size={16} /> Development of Node-Based Lithograph Studio</p>
          <h1>Node-Based Lithograph Studio</h1>
          <p className="lede">A ComfyUI-style print graphics playground: connect image, shader, screen, and layer nodes to generate real-time lithograph looks in the browser.</p>
        </div>
        <div className="header-actions"><button><Zap size={17} /> Compile graph</button><button><Download size={17} /> Export look</button></div>
      </header>

      <nav className="example-tabs" aria-label="Example graphs">
        {examples.map((ex) => <button key={ex.id} className={ex.id === active ? 'active' : ''} onClick={() => setActive(ex.id)}><b>{ex.name}</b><span>{ex.label}</span></button>)}
      </nav>

      <section className="studio-frame">
        <div className="workspace">
          <LithoPreview graph={graph} />
          <GraphCanvas graph={graph} />
        </div>
        <Inspector graph={graph} />
      </section>
    </main>
  )
}
