// Hand-drawn SVG covers, one per project. Each abstracts what the repository actually does.

const Frame = ({ children, from, to, id }) => (
  <svg viewBox="0 0 480 280" className="h-full w-full" role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <pattern id={`dots-${id}`} width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1" fill="#12151c" opacity=".07" />
      </pattern>
    </defs>
    <rect width="480" height="280" fill={`url(#bg-${id})`} />
    <rect width="480" height="280" fill={`url(#dots-${id})`} />
    {children}
  </svg>
)

function Rag() {
  return (
    <Frame id="rag" from="#eef3ff" to="#f3f0ff">
      {/* stacked manual pages */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${46 + i * 14} ${58 + i * 12})`}>
          <rect width="118" height="150" rx="10" fill="#fff" stroke="#dfe5f2" />
          {[24, 38, 52, 66, 80, 94, 108].map((y, k) => (
            <rect key={y} x="14" y={y} width={k % 3 === 2 ? 56 : 88} height="5" rx="2.5" fill={i === 2 && k === 3 ? '#3b6cf6' : '#e7ebf4'} opacity={i === 2 && k === 3 ? 0.8 : 1} />
          ))}
          <rect x="14" y="10" width="40" height="6" rx="3" fill="#cfd8ee" />
        </g>
      ))}
      {/* retrieval beams */}
      <g fill="none" strokeWidth="1.5" strokeLinecap="round">
        <path d="M196 148 C 250 148, 250 96, 300 96" stroke="#3b6cf6" strokeDasharray="4 6" className="animate-dash" />
        <path d="M196 148 C 250 148, 250 148, 300 148" stroke="#8b7cf6" strokeDasharray="4 6" className="animate-dash" />
        <path d="M196 148 C 250 148, 250 200, 300 200" stroke="#2bb8d6" strokeDasharray="4 6" className="animate-dash" />
      </g>
      <circle cx="196" cy="148" r="5" fill="#3b6cf6" />
      {/* answer bubble */}
      <g transform="translate(300 70)">
        <rect width="140" height="150" rx="16" fill="#fff" stroke="#dfe5f2" />
        <rect x="14" y="16" width="70" height="7" rx="3.5" fill="#12151c" opacity=".8" />
        {[34, 46, 58, 70].map((y, k) => <rect key={y} x="14" y={y} width={k === 3 ? 66 : 108} height="5" rx="2.5" fill="#e7ebf4" />)}
        <rect x="14" y="86" width="112" height="24" rx="6" fill="#12151c" />
        <text x="22" y="102" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#9fe6f3">show ip route</text>
        {['p.12', 'p.47'].map((t, k) => (
          <g key={t} transform={`translate(${14 + k * 52} 122)`}>
            <rect width="46" height="16" rx="8" fill={k ? '#efecff' : '#e6edff'} />
            <text x="23" y="11" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill={k ? '#8b7cf6' : '#3b6cf6'}>[{k + 1}] {t}</text>
          </g>
        ))}
      </g>
    </Frame>
  )
}

function Iroc() {
  return (
    <Frame id="iroc" from="#f4f1ff" to="#eef6ff">
      {/* terrain contours */}
      <g fill="none" stroke="#8b7cf6" opacity=".22">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M-10 ${190 + i * 16} C 90 ${150 + i * 16}, 170 ${230 + i * 10}, 260 ${180 + i * 14} S 420 ${150 + i * 18}, 500 ${170 + i * 14}`} />
        ))}
        {[0, 1, 2].map((i) => <ellipse key={i} cx="360" cy="80" rx={22 + i * 16} ry={12 + i * 9} />)}
      </g>
      {/* flight path */}
      <path d="M30 240 C 120 200, 140 90, 240 110 S 380 60, 450 40" fill="none" stroke="#3b6cf6" strokeWidth="1.5" strokeDasharray="3 6" className="animate-dash" />
      {/* drone */}
      <g transform="translate(240 110)">
        <circle r="26" fill="#3b6cf6" opacity=".08" />
        <g stroke="#12151c" strokeWidth="2" strokeLinecap="round">
          <line x1="-14" y1="-14" x2="14" y2="14" /><line x1="14" y1="-14" x2="-14" y2="14" />
        </g>
        {[[-14, -14], [14, -14], [-14, 14], [14, 14]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="9" ry="2.5" fill="#8b7cf6" opacity=".55" />)}
        <rect x="-6" y="-5" width="12" height="10" rx="3" fill="#12151c" />
      </g>
      {/* detections */}
      {[
        { x: 300, y: 66, w: 120, h: 62, l: 'crater', c: '0.81', col: '#8b7cf6' },
        { x: 60, y: 160, w: 110, h: 56, l: 'crack', c: '0.81', col: '#3b6cf6' },
        { x: 330, y: 176, w: 96, h: 62, l: 'rocks', c: 'DINOv2 ✓', col: '#2bb8d6' },
      ].map((b) => (
        <g key={b.l}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill={b.col} fillOpacity=".06" stroke={b.col} strokeWidth="1.5" />
          <rect x={b.x} y={b.y - 16} width={Math.max(b.w * 0.82, (b.l.length + b.c.length + 3) * 5.6 + 10)} height="16" rx="4" fill={b.col} />
          <text x={b.x + 6} y={b.y - 5} fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#fff">{b.l} · {b.c}</text>
        </g>
      ))}
      <text x="24" y="262" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#4a5263">/rtabmap/odom → x 2.41  y −0.87</text>
    </Frame>
  )
}

function Sih() {
  const heat = [0.15, 0.4, 0.2, 0.55, 0.9, 0.45, 0.25, 0.6, 0.3]
  const people = [[70, 62], [96, 80], [180, 70], [168, 104], [212, 120], [222, 150], [196, 162], [240, 136], [252, 176], [110, 214], [300, 210], [318, 190], [62, 150], [330, 80], [150, 186]]
  return (
    <Frame id="sih" from="#e9f8fb" to="#eef2ff">
      <g transform="translate(40 40)">
        {heat.map((v, i) => (
          <rect key={i} x={(i % 3) * 108} y={Math.floor(i / 3) * 68} width="104" height="64" rx="10" fill="#2bb8d6" fillOpacity={0.05 + v * 0.32} stroke="#fff" strokeWidth="2" />
        ))}
        {heat.map((v, i) => (
          <text key={`t${i}`} x={(i % 3) * 108 + 10} y={Math.floor(i / 3) * 68 + 18} fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#12151c" opacity=".55">
            {Math.round(v * 10)}
          </text>
        ))}
        {people.map(([x, y], k) => (
          <g key={k} transform={`translate(${x - 40} ${y - 40})`}>
            <circle r="3.6" fill="#12151c" opacity=".75" />
            <rect x="-6" y="-8" width="12" height="18" rx="3" fill="none" stroke="#3b6cf6" strokeWidth="1" opacity=".6" />
          </g>
        ))}
      </g>
      {/* drone + fog screen */}
      <g transform="translate(400 70)">
        <rect x="-22" y="-6" width="44" height="12" rx="6" fill="#12151c" />
        <line x1="-30" y1="-10" x2="-10" y2="-10" stroke="#8b7cf6" strokeWidth="3" strokeLinecap="round" />
        <line x1="10" y1="-10" x2="30" y2="-10" stroke="#8b7cf6" strokeWidth="3" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-20 + i * 10} y1="12" x2={-24 + i * 12} y2="150" stroke="#2bb8d6" strokeWidth="6" opacity=".12" strokeLinecap="round" />)}
        <rect x="-30" y="60" width="60" height="44" rx="6" fill="#fff" opacity=".75" />
        <text x="0" y="78" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#4a5263">crowd</text>
        <text x="0" y="94" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="13" fill="#12151c">15</text>
      </g>
    </Frame>
  )
}

function Meet() {
  return (
    <Frame id="meet" from="#f3f0ff" to="#fff4f8">
      {/* transcript */}
      <g transform="translate(40 50)">
        <rect width="170" height="180" rx="14" fill="#fff" stroke="#e6e2f6" />
        {[
          ['a', 120], ['b', 90], ['a', 132], ['c', 76], ['b', 110],
        ].map(([n, w], i) => (
          <g key={i} transform={`translate(14 ${20 + i * 31})`}>
            <circle cx="6" cy="6" r="6" fill={['#8b7cf6', '#3b6cf6', '#2bb8d6'][i % 3]} opacity=".7" />
            <rect x="18" y="0" width="34" height="5" rx="2.5" fill="#12151c" opacity=".55" />
            <rect x="18" y="10" width={w} height="5" rx="2.5" fill={i === 2 ? '#8b7cf6' : '#ece9f7'} opacity={i === 2 ? 0.55 : 1} />
          </g>
        ))}
      </g>
      {/* LLM node */}
      <g transform="translate(240 140)">
        <circle r="20" fill="#fff" stroke="#e6e2f6" />
        <path d="M-7 -1 L0 -9 L7 -1 L0 7 Z" fill="#8b7cf6" />
        <text y="40" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#4a5263">JSON</text>
      </g>
      <path d="M212 140 H 218 M262 140 H 270" stroke="#8b7cf6" strokeWidth="1.5" />
      {/* action items */}
      <g transform="translate(276 50)">
        {[
          { t: 'Ship API draft', o: 'backend', d: 'Fri', done: true },
          { t: 'Share eval report', o: 'ml-lead', d: 'Mon', done: false, late: true },
          { t: 'Book demo slot', o: 'design', d: 'Wed', done: false },
        ].map((a, i) => (
          <g key={a.t} transform={`translate(0 ${i * 62})`}>
            <rect width="168" height="52" rx="12" fill="#fff" stroke={a.late ? '#f3c0cf' : '#e6e2f6'} />
            <rect x="12" y="16" width="18" height="18" rx="6" fill={a.done ? '#1fa89a' : '#fff'} stroke={a.done ? '#1fa89a' : '#cfd5e1'} />
            {a.done && <path d="M16 25 l4 4 l7 -8" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />}
            <text x="40" y="23" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#12151c">{a.t}</text>
            <text x="40" y="38" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#7a8396">@{a.o} · due {a.d}</text>
            {a.late && <circle cx="152" cy="14" r="4" fill="#e4577f" />}
          </g>
        ))}
      </g>
    </Frame>
  )
}

function Earth() {
  return (
    <Frame id="earth" from="#e8f7f4" to="#eef3ff">
      {/* map */}
      <g transform="translate(30 30)">
        <rect width="250" height="220" rx="16" fill="#fff" opacity=".8" stroke="#dbe9e6" />
        <g fill="none" stroke="#1fa89a" opacity=".18">
          {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M0 ${40 + i * 40} C 60 ${20 + i * 40}, 140 ${70 + i * 40}, 250 ${30 + i * 40}`} />)}
        </g>
        <path d="M40 60 L120 44 L150 100 L96 136 L46 118 Z" fill="#1fa89a" fillOpacity=".16" stroke="#1fa89a" strokeWidth="1.8" />
        <path d="M150 130 L214 118 L226 182 L160 196 Z" fill="#3b6cf6" fillOpacity=".12" stroke="#3b6cf6" strokeWidth="1.8" />
        {[[40, 60], [120, 44], [150, 100], [96, 136], [46, 118]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill="#fff" stroke="#1fa89a" strokeWidth="1.5" />)}
        <g transform="translate(70 84)">
          <rect width="62" height="20" rx="10" fill="#12151c" />
          <text x="31" y="13.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#fff">42.6 ha</text>
        </g>
      </g>
      {/* chart */}
      <g transform="translate(300 54)">
        <rect width="150" height="172" rx="16" fill="#fff" stroke="#dbe9e6" />
        <text x="14" y="24" fontFamily="JetBrains Mono, monospace" fontSize="9" fill="#7a8396">NDVI · 12 mo</text>
        <g stroke="#eef1f7">{[50, 80, 110, 140].map((y) => <line key={y} x1="14" x2="136" y1={y} y2={y} />)}</g>
        <path d="M14 130 L34 122 L54 126 L74 104 L94 98 L114 78 L136 66" fill="none" stroke="#1fa89a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 140 L34 136 L54 128 L74 124 L94 114 L114 110 L136 98" fill="none" stroke="#3b6cf6" strokeWidth="2" strokeDasharray="3 4" strokeLinecap="round" />
        <circle cx="136" cy="66" r="4" fill="#1fa89a" />
        <text x="14" y="160" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#4a5263">PostGIS · POLYGON 4326</text>
      </g>
    </Frame>
  )
}

const MAP = { rag: Rag, iroc: Iroc, sih: Sih, meet: Meet, earth: Earth }

export default function ProjectVisual({ kind }) {
  const C = MAP[kind]
  return <C />
}
