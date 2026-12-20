import { useId, useMemo } from 'react'
import type { SceneVariant } from '../data/types'

/*
 * Ilustrações procedurais em SVG usadas como "fotos demonstrativas".
 * Cada destino tem uma cena (paisagem em camadas + elemento do lugar) gerada a partir de uma semente.
 */

const PALETTES = [
  // sky top, sky bottom, sun, far, mid, near, ground, accent light
  ['#1a2140', '#f28a4b', '#ffd38a', '#7a5f7d', '#4a3c5c', '#2a2438', '#16131f', '#ffc56b'], // amanhecer
  ['#25364f', '#f4b15e', '#fff0c4', '#93735e', '#5f4b45', '#322a2b', '#1b1717', '#ffcf73'], // dourado
  ['#56697c', '#cdd6da', '#fbfaf3', '#8ea3ae', '#617784', '#36464f', '#1d262c', '#ffd27a'], // neblina de serra
  ['#100e22', '#c24f6b', '#ffb07a', '#5e3b62', '#3b2946', '#211a2c', '#140f1b', '#ffc56b'], // entardecer
  ['#295b7a', '#a4d4dc', '#fff6d8', '#5a8a7a', '#33604f', '#1d3d33', '#12241d', '#ffd27a'], // mata, dia
]

function rng(seed: number) {
  let a = seed >>> 0 || 1
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function ridge(r: () => number, base: number, amp: number, step = 18) {
  const p1 = r() * 10
  const p2 = r() * 10
  const f1 = 0.008 + r() * 0.01
  const f2 = 0.025 + r() * 0.02
  let d = `M-10 260 L-10 ${base}`
  for (let x = -10; x <= 410; x += step) {
    const y = base - amp * (0.6 * Math.sin(x * f1 + p1) + 0.4 * Math.sin(x * f2 + p2)) - amp * 0.3
    d += ` L${x} ${y.toFixed(1)}`
  }
  return d + ' L410 260 Z'
}

function Araucaria({ x, y, h, c }: { x: number; y: number; h: number; c: string }) {
  const tier = (yy: number, w: number) => `M${x - w / 2} ${yy} Q${x} ${yy - h * 0.2} ${x + w / 2} ${yy} Q${x} ${yy + h * 0.05} ${x - w / 2} ${yy}Z`
  return (
    <g fill={c} stroke={c}>
      <line x1={x} y1={y} x2={x} y2={y - h * 0.92} strokeWidth={Math.max(1.2, h * 0.04)} />
      <path d={tier(y - h * 0.8, h * 0.62)} />
      <path d={tier(y - h * 0.66, h * 0.44)} strokeWidth="0" />
      <path d={tier(y - h * 0.93, h * 0.42)} strokeWidth="0" />
    </g>
  )
}

function Moto({ x, y, s = 1, c, light }: { x: number; y: number; s?: number; c: string; light?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="-12" cy="-7" r="6.5" fill="none" stroke={c} strokeWidth="2.6" />
      <circle cx="12" cy="-7" r="6.5" fill="none" stroke={c} strokeWidth="2.6" />
      <path d="M-12 -7 L-3 -15 L6 -15 L12 -7 M-7 -16 Q0 -22 7 -17 L9 -14 L-6 -13 Z M9 -16 L13 -24 L16 -24" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {light && <circle cx="14.5" cy="-18" r="1.6" fill={light} />}
    </g>
  )
}

function Windows({ x, y, cols, rows, w = 7, h = 8, gx = 6, gy = 6, c }: { x: number; y: number; cols: number; rows: number; w?: number; h?: number; gx?: number; gy?: number; c: string }) {
  const out = []
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) out.push(<rect key={`${i}-${j}`} x={x + i * (w + gx)} y={y + j * (h + gy)} width={w} height={h} fill={c} rx="1" />)
  return <>{out}</>
}

export function Scene({
  variant,
  palette = 0,
  seed = 1,
  className,
  rounded,
}: {
  variant: SceneVariant
  palette?: number
  seed?: number
  className?: string
  rounded?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const [s0, s1, sun, far, mid, near, ground, lit] = PALETTES[palette % PALETTES.length]
  const g = useMemo(() => {
    const r = rng(seed * 9301 + palette * 49297 + variant.length * 233)
    return {
      sunX: 70 + r() * 260,
      sunY: 70 + r() * 45,
      far: ridge(r, 120 + r() * 15, 22 + r() * 18, 14),
      mid: ridge(r, 150 + r() * 15, 18 + r() * 16, 16),
      near: ridge(r, 185 + r() * 12, 12 + r() * 12, 20),
      trees: Array.from({ length: 5 }, () => ({ x: r() * 400, h: 26 + r() * 30 })),
      flip: r() > 0.5,
      stars: Array.from({ length: 22 }, () => [r() * 400, r() * 110, r() * 1.1 + 0.3]),
      vx: 160 + r() * 90,
    }
  }, [seed, palette, variant])

  const hz = 172 // horizonte da estrada

  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={className} style={rounded ? { borderRadius: 'inherit' } : undefined} aria-hidden="true">
      <defs>
        <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} />
          <stop offset="1" stopColor={s1} />
        </linearGradient>
        <radialGradient id={`glow${uid}`}>
          <stop offset="0" stopColor={sun} stopOpacity="0.9" />
          <stop offset="0.25" stopColor={sun} stopOpacity="0.35" />
          <stop offset="1" stopColor={sun} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`water${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#cfe3ea" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`sea${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s1} stopOpacity="0.75" />
          <stop offset="1" stopColor={near} />
        </linearGradient>
      </defs>

      <rect width="400" height="250" fill={`url(#sky${uid})`} />
      {palette === 3 && g.stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity="0.6" />)}
      <circle cx={g.sunX} cy={g.sunY} r="90" fill={`url(#glow${uid})`} />
      <circle cx={g.sunX} cy={g.sunY} r="15" fill={sun} />

      <path d={g.far} fill={far} />
      {variant === 'overlook' && (
        <g fill="#fff" opacity="0.32">
          <ellipse cx="120" cy="150" rx="150" ry="14" />
          <ellipse cx="300" cy="158" rx="170" ry="12" />
          <ellipse cx="200" cy="168" rx="200" ry="10" />
        </g>
      )}
      {variant === 'coast' ? (
        <>
          <rect x="-10" y="150" width="420" height="110" fill={`url(#sea${uid})`} />
          <g stroke={sun} strokeLinecap="round" opacity="0.7">
            {[156, 164, 174, 186, 200].map((y, i) => (
              <line key={y} x1={g.sunX - 30 + i * 4} x2={g.sunX + 30 - i * 4} y1={y} y2={y} strokeWidth={2 - i * 0.25} />
            ))}
          </g>
          <path d={`M${g.flip ? 260 : -10} 250 L${g.flip ? 260 : -10} 170 Q${g.flip ? 330 : 60} 150 ${g.flip ? 410 : 150} 200 L${g.flip ? 410 : 170} 250Z`} fill={ground} />
          <path d="M300 152 q20 -14 44 0z" fill={mid} opacity="0.8" />
        </>
      ) : (
        <>
          <path d={g.mid} fill={mid} />
          <path d={g.near} fill={near} />
        </>
      )}

      {variant !== 'coast' &&
        g.trees.map((t, i) => <Araucaria key={i} x={t.x} y={205 + (i % 2) * 8} h={t.h} c={ground} />)}

      {variant === 'road' && (
        <g>
          <path d={`M60 252 C150 215 ${g.vx - 60} ${hz + 40} ${g.vx - 2} ${hz} L${g.vx + 2} ${hz} C${g.vx + 10} ${hz + 40} 250 212 360 252Z`} fill="#17181b" />
          <path d={`M210 252 C200 222 ${g.vx - 20} ${hz + 30} ${g.vx} ${hz + 1}`} fill="none" stroke={lit} strokeWidth="2.2" strokeDasharray="9 8" opacity="0.85" />
          <rect x="-10" y="232" width="420" height="20" fill={ground} opacity="0.4" />
        </g>
      )}

      {variant === 'overlook' && (
        <g>
          <path d={g.flip ? 'M410 252 L410 168 Q340 172 290 196 L250 252Z' : 'M-10 252 L-10 168 Q60 172 110 196 L150 252Z'} fill={ground} />
          <g stroke={lit} strokeWidth="1.4" opacity="0.8">
            {g.flip ? (
              <>
                <line x1="300" y1="190" x2="380" y2="174" />
                {[305, 325, 345, 365].map((x) => <line key={x} x1={x} y1={189 - (x - 300) * 0.2} x2={x} y2={199 - (x - 300) * 0.2} />)}
              </>
            ) : (
              <>
                <line x1="20" y1="174" x2="100" y2="190" />
                {[35, 55, 75, 95].map((x) => <line key={x} x1={x} y1={177 + (x - 20) * 0.2} x2={x} y2={187 + (x - 20) * 0.2} />)}
              </>
            )}
          </g>
          <Moto x={g.flip ? 355 : 52} y={g.flip ? 186 : 186} s={0.9} c={ground} light={lit} />
        </g>
      )}

      {variant === 'waterfall' && (
        <g>
          <path d="M-10 252 L-10 90 Q60 70 120 110 Q150 140 170 252Z" fill={ground} />
          <path d="M410 252 L410 80 Q340 70 280 110 Q250 140 232 252Z" fill={ground} />
          <path d="M178 80 Q200 74 224 80 L236 226 L166 226Z" fill={`url(#water${uid})`} />
          <g stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2">
            {[186, 196, 206, 216].map((x) => <line key={x} x1={x} y1="86" x2={x + (x - 200) * 0.25} y2="222" />)}
          </g>
          <ellipse cx="201" cy="232" rx="80" ry="12" fill="#e7f2f5" opacity="0.55" />
          <ellipse cx="201" cy="222" rx="54" ry="16" fill="#fff" opacity="0.35" />
        </g>
      )}

      {(variant === 'cafe' || variant === 'restaurant') && (
        <g>
          <rect x="-10" y="214" width="420" height="40" fill={ground} />
          {variant === 'cafe' ? (
            <g transform={g.flip ? 'translate(-110 0)' : ''}>
              <path d="M228 214 L228 168 L274 136 L320 168 L320 214Z" fill={ground} />
              <path d="M220 172 L274 132 L328 172" fill="none" stroke={ground} strokeWidth="6" strokeLinejoin="round" />
              <rect x="300" y="138" width="8" height="18" fill={ground} />
              <Windows x={240} y={176} cols={3} rows={2} c={lit} w={10} h={9} gx={7} gy={7} />
              <rect x="268" y="150" width="12" height="12" rx="6" fill={lit} opacity="0.9" />
              <path d="M310 136 q-6 -10 2 -18 q8 -8 0 -18" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
              <rect x="210" y="208" width="130" height="4" fill={lit} opacity="0.25" />
            </g>
          ) : (
            <g transform={g.flip ? 'translate(-150 0)' : ''}>
              <path d="M190 214 L190 176 L360 176 L360 214Z" fill={ground} />
              <path d="M180 178 L275 154 L370 178" fill={ground} />
              <rect x="220" y="160" width="110" height="12" rx="2" fill={lit} opacity="0.95" />
              <Windows x={202} y={186} cols={7} rows={1} c={lit} w={14} h={12} gx={8} />
            </g>
          )}
          <Moto x={g.flip ? 300 : 140} y={226} s={1.15} c={near} light={lit} />
          {variant === 'restaurant' && <Moto x={g.flip ? 345 : 95} y={228} s={1.1} c={near} />}
        </g>
      )}

      {variant === 'bakery' && (
        <g>
          <rect x="-10" y="212" width="420" height="40" fill={ground} />
          {[0, 1, 2].map((i) => {
            const x = 60 + i * 100
            const h = 70 + ((i * 37 + seed) % 30)
            return (
              <g key={i}>
                <rect x={x} y={212 - h} width="92" height={h} fill={ground} />
                <path d={`M${x - 4} ${212 - h} L${x + 46} ${212 - h - 26} L${x + 96} ${212 - h}Z`} fill={ground} />
                <Windows x={x + 12} y={212 - h + 12} cols={3} rows={1} c={lit} w={14} h={12} gx={10} />
                {i === 1 && (
                  <>
                    <path d={`M${x} 184 L${x + 92} 184 L${x + 86} 196 L${x + 6} 196Z`} fill="var(--color-flare)" />
                    <g fill="#fff" opacity="0.85">
                      {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 9 + k * 13} y="185" width="6" height="10" />)}
                    </g>
                    <rect x={x + 22} y="198" width="48" height="14" fill={lit} />
                  </>
                )}
              </g>
            )
          })}
          <Moto x={g.flip ? 70 : 330} y={226} s={1.1} c={near} light={lit} />
        </g>
      )}

      {variant === 'timber' && (
        <g>
          <rect x="-10" y="214" width="420" height="40" fill={ground} />
          <g transform={g.flip ? 'translate(-120 0)' : ''}>
            <rect x="200" y="150" width="150" height="64" fill="#dcd0b6" />
            <path d="M190 152 L275 104 L360 152Z" fill="#5a2a22" />
            <g stroke="#3a2a22" strokeWidth="4">
              <rect x="200" y="150" width="150" height="64" fill="none" />
              <line x1="200" y1="182" x2="350" y2="182" />
              {[237, 275, 313].map((x) => <line key={x} x1={x} y1="150" x2={x} y2="214" />)}
              <line x1="200" y1="150" x2="237" y2="182" />
              <line x1="313" y1="182" x2="350" y2="214" />
              <line x1="275" y1="150" x2="313" y2="182" />
            </g>
            <Windows x={246} y={158} cols={1} rows={1} c={lit} w={20} h={18} />
            <Windows x={208} y={190} cols={1} rows={1} c={lit} w={20} h={16} />
            <Windows x={322} y={190} cols={1} rows={1} c={lit} w={20} h={16} />
            <g fill="#e0577a" opacity="0.9">
              {[206, 222, 238, 300, 318, 336].map((x, i) => <circle key={x} cx={x} cy={214 - (i % 2) * 3} r="4" />)}
            </g>
          </g>
          <Moto x={g.flip ? 330 : 120} y={228} s={1.1} c={near} light={lit} />
        </g>
      )}

      {variant === 'village' && (
        <g>
          <path d="M-10 252 L-10 206 Q200 176 410 206 L410 252Z" fill={ground} />
          <g transform={g.flip ? 'translate(-140 0)' : ''}>
            <rect x="262" y="120" width="22" height="80" fill={ground} />
            <path d="M258 122 L273 88 L288 122Z" fill={ground} />
            <line x1="273" y1="88" x2="273" y2="76" stroke={ground} strokeWidth="2" />
            <line x1="267" y1="81" x2="279" y2="81" stroke={ground} strokeWidth="2" />
            <rect x="268" y="132" width="10" height="14" rx="5" fill={lit} />
            <rect x="284" y="160" width="70" height="40" fill={ground} />
            <path d="M280 162 L319 140 L358 162Z" fill={ground} />
            <Windows x={292} y={170} cols={3} rows={1} c={lit} w={10} h={10} gx={10} />
          </g>
          {[40, 110, 170].map((x, i) => (
            <g key={x} transform={g.flip ? 'translate(200 0)' : ''}>
              <rect x={x} y={192 - i * 2} width="40" height="22" fill={ground} />
              <path d={`M${x - 3} ${193 - i * 2} L${x + 20} ${180 - i * 2} L${x + 43} ${193 - i * 2}Z`} fill={ground} />
              <rect x={x + 8} y={198 - i * 2} width="8" height="7" fill={lit} />
            </g>
          ))}
        </g>
      )}

      {variant === 'coast' && <Moto x={g.flip ? 330 : 80} y={192} s={1} c={near} light={lit} />}
    </svg>
  )
}
