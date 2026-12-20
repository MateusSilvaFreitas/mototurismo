import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import { LocateFixed, Minus, Plus } from 'lucide-react'
import { CITIES, HOME } from '../data/destinations'
import type { Place } from '../data/types'
import { cx, fmt1 } from '../lib/format'
import {
  CONTOURS,
  ISLAND,
  MAJOR_ROADS,
  MINOR_ROADS,
  OCEAN,
  RIVERS,
  ROAD_FACTOR,
  pathOf,
  project,
  smoothPath,
  unproject,
  type LL,
} from '../lib/geo'
import { CategoryIcon } from './ui'

// caminhos do mapa base, em km
const BASE = {
  ocean: pathOf(OCEAN, true),
  island: pathOf(ISLAND, true),
  rivers: RIVERS.map((r) => pathOf(r)),
  major: MAJOR_ROADS.map((r) => pathOf(r)),
  minor: MINOR_ROADS.map((r) => pathOf(r)),
  contours: CONTOURS.map((c) => pathOf(c, true)),
}
const HOME_W = project(HOME)
const RINGS = [25, 50, 100, 150, 200, 300]

type View = { cx: number; cy: number; s: number }
type Pad = { top: number; bottom: number; left: number; right: number }

const tier = (r: number, n: number) => (!n ? '#9aa1a9' : r >= 4.6 ? '#ffb21f' : r >= 4.0 ? '#ff7a1a' : '#9aa1a9')

export interface MapProps {
  places?: Place[]
  dimmed?: Set<string>
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  range?: [number, number]
  route?: { ids: string[]; points: LL[] }
  fitKey?: string
  fitTo?: 'range' | 'points' | 'home'
  fitPoints?: LL[]
  pad?: Partial<Pad>
  interactive?: boolean
  controls?: boolean
  onPick?: (ll: LL) => void
  pickPoint?: LL | null
  className?: string
  showRingLabels?: boolean
}

export function MapView({
  places = [],
  dimmed,
  selectedId,
  onSelect,
  range,
  route,
  fitKey = '',
  fitTo = 'range',
  fitPoints,
  pad: padIn,
  interactive = true,
  controls = interactive,
  onPick,
  pickPoint,
  className,
  showRingLabels = true,
}: MapProps) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>({ cx: HOME_W.x, cy: HOME_W.y, s: 1.4 })
  const viewRef = useRef(view)
  viewRef.current = view
  const anim = useRef<number>(0)
  const pad: Pad = { top: 0, bottom: 0, left: 0, right: 0, ...padIn }

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [])

  const animateTo = useCallback((target: View, ms = 420) => {
    cancelAnimationFrame(anim.current)
    const from = viewRef.current
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      const e = 1 - Math.pow(1 - k, 3)
      const ls = Math.log(from.s) + (Math.log(target.s) - Math.log(from.s)) * e
      setView({ cx: from.cx + (target.cx - from.cx) * e, cy: from.cy + (target.cy - from.cy) * e, s: Math.exp(ls) })
      if (k < 1) anim.current = requestAnimationFrame(step)
    }
    anim.current = requestAnimationFrame(step)
  }, [])

  // enquadramento automático
  const computeFit = useCallback((): View | null => {
    const { w, h } = size
    if (!w || !h) return null
    const aw = Math.max(80, w - pad.left - pad.right)
    const ah = Math.max(80, h - pad.top - pad.bottom)
    const offX = (pad.left - pad.right) / 2
    const offY = (pad.top - pad.bottom) / 2
    let cxw = HOME_W.x
    let cyw = HOME_W.y
    let s = 1.4
    if (fitTo === 'range' && range) {
      const r = (range[0] === 0 && range[1] >= 350 ? 190 : Math.min(range[1], 300)) / ROAD_FACTOR
      s = Math.min(aw, ah) / 2 / (r * 1.1)
    } else if (fitTo === 'points' && fitPoints && fitPoints.length) {
      const pts = fitPoints.map(project)
      const xs = pts.map((p) => p.x)
      const ys = pts.map((p) => p.y)
      const minX = Math.min(...xs)
      const maxX = Math.max(...xs)
      const minY = Math.min(...ys)
      const maxY = Math.max(...ys)
      cxw = (minX + maxX) / 2
      cyw = (minY + maxY) / 2
      const spanX = Math.max(6, maxX - minX)
      const spanY = Math.max(6, maxY - minY)
      s = Math.min(aw / (spanX * 1.3), ah / (spanY * 1.3), 9)
    } else if (fitTo === 'home') {
      s = 3
    }
    return { cx: cxw - offX / s, cy: cyw - offY / s, s }
  }, [size.w, size.h, fitTo, range?.[0], range?.[1], fitPoints, pad.left, pad.right, pad.top, pad.bottom])

  const firstFit = useRef(true)
  useEffect(() => {
    const v = computeFit()
    if (!v) return
    if (firstFit.current) {
      setView(v)
      firstFit.current = false
    } else animateTo(v)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, size.w > 0, size.h > 0])

  // centraliza o pino selecionado
  useEffect(() => {
    if (!selectedId || !interactive || !size.w) return
    const p = places.find((x) => x.id === selectedId)
    if (!p) return
    const w = project(p)
    const v = viewRef.current
    const sx = (w.x - v.cx) * v.s + size.w / 2
    const sy = (w.y - v.cy) * v.s + size.h / 2
    const inside = sx > pad.left + 40 && sx < size.w - pad.right - 40 && sy > pad.top + 60 && sy < size.h - pad.bottom - 20
    if (!inside) {
      const offX = (pad.left - pad.right) / 2
      const offY = (pad.top - pad.bottom) / 2
      animateTo({ cx: w.x - offX / v.s, cy: w.y - offY / v.s, s: v.s })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const toScreen = (p: { x: number; y: number }) => ({
    x: (p.x - view.cx) * view.s + size.w / 2,
    y: (p.y - view.cy) * view.s + size.h / 2,
  })

  // --- interação: arrastar, pinça, roda
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const moved = useRef(0)
  const zoomAt = (factor: number, px: number, py: number) => {
    const v = viewRef.current
    const s2 = Math.min(16, Math.max(0.35, v.s * factor))
    const wx = v.cx + (px - size.w / 2) / v.s
    const wy = v.cy + (py - size.h / 2) / v.s
    setView({ s: s2, cx: wx - (px - size.w / 2) / s2, cy: wy - (py - size.h / 2) / s2 })
  }

  const onPointerDown = (e: RPointerEvent) => {
    if (!interactive) return
    if ((e.target as HTMLElement).closest('button')) return
    cancelAnimationFrame(anim.current)
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved.current = 0
  }
  const onPointerMove = (e: RPointerEvent) => {
    const map = pointers.current
    const prev = map.get(e.pointerId)
    if (!prev) return
    const rect = box.current!.getBoundingClientRect()
    if (map.size === 1) {
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      moved.current += Math.abs(dx) + Math.abs(dy)
      setView((v) => ({ ...v, cx: v.cx - dx / v.s, cy: v.cy - dy / v.s }))
    } else if (map.size === 2) {
      const [a, b] = [...map.entries()].map(([id, p]) => (id === e.pointerId ? { x: e.clientX, y: e.clientY } : p))
      const [pa, pb] = [...map.values()]
      const d0 = Math.hypot(pa.x - pb.x, pa.y - pb.y)
      const d1 = Math.hypot(a.x - b.x, a.y - b.y)
      moved.current += 10
      if (d0 > 0) zoomAt(d1 / d0, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top)
    }
    map.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  const onPointerUp = (e: RPointerEvent) => {
    const had = pointers.current.has(e.pointerId)
    pointers.current.delete(e.pointerId)
    if (!had || moved.current > 6 || pointers.current.size) return
    const rect = box.current!.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    if (onPick) {
      const v = viewRef.current
      onPick(unproject(v.cx + (px - size.w / 2) / v.s, v.cy + (py - size.h / 2) / v.s))
    } else onSelect?.(null)
  }
  useEffect(() => {
    const el = box.current
    if (!el || !interactive) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      cancelAnimationFrame(anim.current)
      zoomAt(Math.exp(-e.deltaY * 0.0018), e.clientX - rect.left, e.clientY - rect.top)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  const routePath = useMemo(() => (route && route.points.length > 1 ? smoothPath(route.points.map(project)) : ''), [route])
  const s = view.s
  const home = toScreen(HOME_W)
  const annulus =
    range && !(range[0] === 0 && range[1] >= 350)
      ? `M${HOME_W.x + range[1] / ROAD_FACTOR} ${HOME_W.y}a${range[1] / ROAD_FACTOR} ${range[1] / ROAD_FACTOR} 0 1 0 ${(-2 * range[1]) / ROAD_FACTOR} 0a${range[1] / ROAD_FACTOR} ${range[1] / ROAD_FACTOR} 0 1 0 ${(2 * range[1]) / ROAD_FACTOR} 0Z` +
        (range[0] > 0
          ? `M${HOME_W.x + range[0] / ROAD_FACTOR} ${HOME_W.y}a${range[0] / ROAD_FACTOR} ${range[0] / ROAD_FACTOR} 0 1 1 ${(-2 * range[0]) / ROAD_FACTOR} 0a${range[0] / ROAD_FACTOR} ${range[0] / ROAD_FACTOR} 0 1 1 ${(2 * range[0]) / ROAD_FACTOR} 0Z`
          : '')
      : ''

  const routeIndex = new Map(route?.ids.map((id, i) => [id, i + 1]) ?? [])
  const sorted = [...places].sort((a, b) => {
    const da = dimmed?.has(a.id) ? 0 : 1
    const db = dimmed?.has(b.id) ? 0 : 1
    if (a.id === selectedId) return 1
    if (b.id === selectedId) return -1
    return da - db || a.rating - b.rating
  })

  // evita pinos sobrepostos: os de menor prioridade viram pontos
  const collapsed = new Set<string>()
  if (size.w > 0 && !route) {
    const placed: { x: number; y: number }[] = []
    const prio = [...sorted].reverse().filter((p) => !dimmed?.has(p.id))
    for (const p of prio) {
      const pt = toScreen(project(p))
      if (p.id !== selectedId && placed.some((q) => Math.abs(q.x - pt.x) < 54 && Math.abs(q.y - pt.y) < 30)) collapsed.add(p.id)
      else placed.push(pt)
    }
  }

  return (
    <div
      ref={box}
      className={cx(className?.includes('absolute') ? '' : 'relative', 'overflow-hidden bg-[#111316] select-none', interactive && 'touch-none cursor-grab active:cursor-grabbing', className)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
    >
      {size.w > 0 && (
        <svg width={size.w} height={size.h} className="absolute inset-0">
          <g transform={`translate(${size.w / 2 - view.cx * s} ${size.h / 2 - view.cy * s}) scale(${s})`}>
            {BASE.contours.map((d, i) => (
              <path key={i} d={d} fill={i % 4 === 3 ? '#16191d' : 'none'} stroke="#1b1f23" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
            <path d={BASE.ocean} fill="#0a1117" stroke="#1a2a33" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            <path d={BASE.island} fill="#111316" stroke="#1a2a33" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
            {BASE.rivers.map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#1b3644" strokeWidth={s > 1.5 ? 2.5 : 1.6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            ))}
            {s > 0.9 &&
              BASE.minor.map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#2a2f35" strokeWidth={s > 2.5 ? 2.2 : 1.4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              ))}
            {BASE.major.map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke="#0d0f11" strokeWidth={s > 2 ? 5.5 : 4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={d} fill="none" stroke="#3b4148" strokeWidth={s > 2 ? 3 : 2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
            {range && (
              <>
                {annulus && <path d={annulus} fill="#ff7a1a" fillOpacity={0.09} fillRule="evenodd" />}
                {RINGS.map((km) => {
                  const on = range[0] === km || range[1] === km
                  return (
                    <circle
                      key={km}
                      cx={HOME_W.x}
                      cy={HOME_W.y}
                      r={km / ROAD_FACTOR}
                      fill="none"
                      stroke={on ? '#ff7a1a' : '#f4f1ea'}
                      strokeOpacity={on ? 0.75 : 0.1}
                      strokeWidth={on ? 1.5 : 1}
                      strokeDasharray={on ? '6 5' : '3 6'}
                      vectorEffect="non-scaling-stroke"
                    />
                  )
                })}
              </>
            )}
            {routePath && (
              <>
                <path d={routePath} fill="none" stroke="#0c0d0f" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={routePath} fill="none" stroke="#ff7a1a" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <path d={routePath} fill="none" stroke="#ffe0c4" strokeWidth={1.2} strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </>
            )}
          </g>
        </svg>
      )}

      {/* rótulos de cidades */}
      {size.w > 0 &&
        (() => {
          const placedLabels: { x: number; y: number; w: number }[] = []
          return [...CITIES].sort((a, b) => b.size - a.size).filter((c) => c.size === 3 || (c.size === 2 && s > 1.1) || (c.size === 1 && s > 2.4)).filter((c) => {
            const p = toScreen(project(c))
            const w = c.name.length * 7
            if (placedLabels.some((q) => Math.abs(q.x - p.x) < (q.w + w) / 2 + 6 && Math.abs(q.y - p.y) < 18)) return false
            placedLabels.push({ x: p.x, y: p.y, w })
            return true
          })
        })().map((c) => {
          const p = toScreen(project(c))
          if (p.x < -60 || p.y < -20 || p.x > size.w + 60 || p.y > size.h + 20) return null
          return (
            <div
              key={c.name}
              className={cx(
                'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-display font-semibold tracking-wide whitespace-nowrap text-[#6d747c]',
                c.size === 3 ? 'text-[14px]' : 'text-[12px]',
              )}
              style={{ left: p.x, top: p.y + 14 }}
            >
              {c.name}
            </div>
          )
        })}

      {/* rótulos dos anéis */}
      {range && showRingLabels && size.w > 0 &&
        RINGS.filter((km) => km <= Math.max(range[1], 50) + 60).map((km) => {
          const y = home.y - (km / ROAD_FACTOR) * s
          if (y < 8 || y > size.h) return null
          const on = range[0] === km || range[1] === km
          return (
            <div
              key={km}
              className={cx('pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-1.5 text-[11px] font-semibold', on ? 'bg-flare text-ink' : 'bg-[#111316] text-[#6d747c]')}
              style={{ left: home.x, top: y }}
            >
              {km} km
            </div>
          )
        })}

      {/* pinos */}
      {size.w > 0 &&
        sorted.map((p) => {
          const pt = toScreen(project(p))
          if (pt.x < -40 || pt.y < -10 || pt.x > size.w + 40 || pt.y > size.h + 50) return null
          const dim = dimmed?.has(p.id)
          const sel = p.id === selectedId
          const n = routeIndex.get(p.id)
          if (route && n) {
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect?.(p.id)}
                className="absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-flare font-display text-[16px] font-bold text-ink shadow-lg"
                style={{ left: pt.x, top: pt.y, zIndex: 20 }}
                aria-label={`Parada ${n}: ${p.name}`}
              >
                {n}
              </button>
            )
          }
          if (dim || collapsed.has(p.id)) {
            const c = dim ? null : tier(p.rating, p.reviewCount)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect?.(p.id)}
                aria-label={dim ? `${p.name} (fora do filtro)` : p.name}
                className={cx('absolute -translate-x-1/2 -translate-y-1/2 rounded-full border', dim ? 'h-3 w-3 border-[#2a2e33] bg-[#4a5057]' : 'h-3.5 w-3.5 border-2 border-[#16181b]')}
                style={{ left: pt.x, top: pt.y, background: c ?? undefined, zIndex: dim ? 1 : 5 }}
              />
            )
          }
          const col = tier(p.rating, p.reviewCount)
          const small = s < 1 && !sel
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect?.(p.id)}
              aria-label={`${p.name}, ${fmt1(p.rating)} pneus, ${p.distanceKm} km`}
              className="absolute -translate-x-1/2 -translate-y-full transition-transform"
              style={{ left: pt.x, top: pt.y, zIndex: sel ? 30 : 10, transform: `translate(-50%, -100%) scale(${sel ? 1.12 : 1})` }}
            >
              <span
                className={cx(
                  'flex items-center gap-1 rounded-full border-2 font-semibold shadow-[0_4px_14px_rgba(0,0,0,0.55)]',
                  small ? 'h-7 px-1.5' : 'h-8 pr-2.5 pl-1.5 text-[13px]',
                  sel ? 'border-chalk bg-flare text-ink' : 'bg-[#16181b] text-chalk',
                )}
                style={sel ? undefined : { borderColor: col }}
              >
                <span className="grid h-5 w-5 place-items-center rounded-full" style={{ background: sel ? '#0c0d0f' : col, color: sel ? '#ff7a1a' : '#0c0d0f' }}>
                  <CategoryIcon category={p.category} size={12} />
                </span>
                {!small && (p.reviewCount ? fmt1(p.rating) : 'novo')}
              </span>
              <span className="mx-auto block h-2 w-2 -translate-y-1 rotate-45 border-r-2 border-b-2" style={{ background: sel ? '#ff7a1a' : '#16181b', borderColor: sel ? '#f4f1ea' : col }} />
              {sel && (
                <span className="absolute top-[-26px] left-1/2 -translate-x-1/2 rounded-md bg-chalk px-2 py-0.5 text-[12px] font-bold whitespace-nowrap text-ink">{p.name}</span>
              )}
            </button>
          )
        })}

      {/* localização do usuário */}
      {size.w > 0 && (
        <div className="pointer-events-none absolute" style={{ left: home.x, top: home.y, zIndex: 25 }}>
          <span className="absolute -top-5 -left-5 h-10 w-10 animate-pulse-ring rounded-full bg-[#4fa8ff]/50" />
          <span className="absolute -top-[9px] -left-[9px] h-[18px] w-[18px] rounded-full border-[3px] border-white bg-[#4fa8ff] shadow-[0_0_0_4px_rgba(79,168,255,0.25)]" />
        </div>
      )}

      {pickPoint && size.w > 0 && (
        <div className="pointer-events-none absolute -translate-x-1/2 -translate-y-full" style={{ ...(() => { const p = toScreen(project(pickPoint)); return { left: p.x, top: p.y } })(), zIndex: 40 }}>
          <svg width="34" height="44" viewBox="0 0 34 44">
            <path d="M17 43C17 43 32 26 32 16A15 15 0 0 0 2 16C2 26 17 43 17 43Z" fill="#ff7a1a" stroke="#0c0d0f" strokeWidth="2" />
            <circle cx="17" cy="16" r="6" fill="#0c0d0f" />
          </svg>
        </div>
      )}

      {controls && (
        <div className="absolute right-3 flex flex-col gap-2" style={{ bottom: (pad.bottom || 0) + 12, zIndex: 35 }}>
          <MapBtn label="Aproximar" onClick={() => zoomAt(1.6, size.w / 2, size.h / 2)}>
            <Plus size={18} />
          </MapBtn>
          <MapBtn label="Afastar" onClick={() => zoomAt(1 / 1.6, size.w / 2, size.h / 2)}>
            <Minus size={18} />
          </MapBtn>
          <MapBtn
            label="Centralizar em mim"
            onClick={() => {
              const v = computeFit()
              if (v) animateTo(v)
            }}
          >
            <LocateFixed size={18} />
          </MapBtn>
        </div>
      )}
    </div>
  )
}

function MapBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-ink/80 text-chalk shadow-lg backdrop-blur-md hover:bg-panel2"
    >
      {children}
    </button>
  )
}
