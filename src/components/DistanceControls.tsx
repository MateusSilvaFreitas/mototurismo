import { useMemo } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import type { Place } from '../data/types'
import { cx } from '../lib/format'
import { MAX_KM, RANGE_PRESETS, inRange, type Filters } from '../lib/ranking'
import { useStore } from '../lib/store'

export function DualRange({ value, onChange, max = MAX_KM }: { value: [number, number]; onChange: (v: [number, number]) => void; max?: number }) {
  const [lo, hi] = value
  const pct = (v: number) => (v / max) * 100
  return (
    <div className="relative h-10">
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-edge" />
      <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-flare" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
      <input
        type="range"
        aria-label="Distância mínima"
        min={0}
        max={max}
        step={5}
        value={lo}
        onChange={(e) => onChange([Math.min(Number(e.target.value), hi - 5), hi])}
        className="range-thumb absolute inset-0 h-10 w-full"
      />
      <input
        type="range"
        aria-label="Distância máxima"
        min={0}
        max={max}
        step={5}
        value={hi}
        onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo + 5)])}
        className="range-thumb absolute inset-0 h-10 w-full"
      />
    </div>
  )
}

export function DistanceChips({ base, className }: { base: Place[]; className?: string }) {
  const { filters, setFilters } = useStore()
  const counts = useMemo(() => Object.fromEntries(RANGE_PRESETS.map((p) => [p.id, base.filter((x) => inRange(x, p.range)).length])), [base])
  return (
    <div className={cx('no-scrollbar flex gap-2 overflow-x-auto', className)}>
      {RANGE_PRESETS.map((p) => {
        const on = filters.preset === p.id
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={on}
            onClick={() => setFilters({ preset: p.id, range: p.range })}
            className={cx(
              'flex h-12 shrink-0 flex-col items-start justify-center rounded-2xl border px-3.5 text-left leading-tight transition-colors',
              on ? 'border-flare bg-flare text-ink' : 'border-white/10 bg-ink/75 text-chalk backdrop-blur-md hover:border-white/25',
            )}
          >
            <span className="text-[14px] font-semibold whitespace-nowrap">{p.label}</span>
            <span className={cx('text-[11px] whitespace-nowrap', on ? 'text-ink/70' : 'text-mute')}>
              {p.hint} · {counts[p.id]}
            </span>
          </button>
        )
      })}
      <button
        type="button"
        aria-pressed={filters.preset === 'custom'}
        onClick={() => setFilters({ preset: 'custom', range: filters.preset === 'all' ? [40, 120] : filters.range })}
        className={cx(
          'flex h-12 shrink-0 items-center gap-2 rounded-2xl border px-3.5 text-[14px] font-semibold transition-colors',
          filters.preset === 'custom' ? 'border-flare bg-flare text-ink' : 'border-white/10 bg-ink/75 text-chalk backdrop-blur-md',
        )}
      >
        <SlidersHorizontal size={16} />
        Personalizado
      </button>
    </div>
  )
}

export function CustomRangePanel({ filters }: { filters: Filters }) {
  const { setFilters } = useStore()
  if (filters.preset !== 'custom') return null
  return (
    <div className="animate-fade rounded-2xl border border-white/10 bg-ink/85 p-3.5 backdrop-blur-md">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] text-mute">Quero rodar até um lugar entre</span>
        <span className="font-display text-[20px] font-semibold">
          {filters.range[0]}–{filters.range[1]} km
        </span>
      </div>
      <DualRange value={filters.range} onChange={(range) => setFilters({ range })} />
    </div>
  )
}
