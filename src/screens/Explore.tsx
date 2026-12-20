import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownUp, List, Map as MapIcon, Search, SlidersHorizontal, X } from 'lucide-react'
import { CATEGORIES, CATEGORY_PLURAL } from '../data/destinations'
import { CompactCard, FeatureCard } from '../components/DestinationCard'
import { CustomRangePanel, DistanceChips } from '../components/DistanceControls'
import { MapView } from '../components/MapView'
import { CategoryIcon, Chip, DemoNote } from '../components/ui'
import { cx } from '../lib/format'
import { activeFilterCount, inRange, passesFilters, rank, SORT_LABELS, type SortKey } from '../lib/ranking'
import { useStore } from '../lib/store'

function useIsDesktop() {
  const q = '(min-width: 1024px)'
  const [d, setD] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const h = () => setD(m.matches)
    m.addEventListener('change', h)
    return () => m.removeEventListener('change', h)
  }, [])
  return d
}

export function Explore() {
  const { places, filters, setFilters, setSheet, openDetail } = useStore()
  const [mode, setMode] = useState<'mapa' | 'lista'>('mapa')
  const [selected, setSelected] = useState<string | null>(null)
  const desktop = useIsDesktop()
  const rail = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const base = useMemo(() => places.filter((p) => passesFilters(p, filters)), [places, filters])
  const ranked = useMemo(() => rank(base.filter((p) => inRange(p, filters.range)), filters), [base, filters])
  const shown = new Set(ranked.map((r) => r.place.id))
  const dimmed = useMemo(() => new Set(places.filter((p) => !shown.has(p.id)).map((p) => p.id)), [places, ranked])
  const nFilters = activeFilterCount(filters)

  // mantém seleção coerente com a lista
  useEffect(() => {
    if (selected && !shown.has(selected)) setSelected(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ranked])

  const selectPin = (id: string | null) => {
    if (id && !shown.has(id)) {
      openDetail(id)
      return
    }
    setSelected(id)
    if (!id) return
    if (!desktop) {
      const el = rail.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)
      el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    } else {
      listRef.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // carrossel → pino selecionado
  const onRailScroll = () => {
    const el = rail.current
    if (!el) return
    const cards = [...el.querySelectorAll<HTMLElement>('[data-id]')]
    const mid = el.scrollLeft + el.clientWidth / 2
    let best: HTMLElement | null = null
    let bd = Infinity
    for (const c of cards) {
      const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid)
      if (d < bd) {
        bd = d
        best = c
      }
    }
    const id = best?.dataset.id ?? null
    if (id && id !== selected) setSelected(id)
  }

  const rangeLabel = filters.preset === 'all' ? 'qualquer distância' : `${filters.range[0]}–${filters.range[1]} km`

  const header = (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-2xl border border-white/10 bg-ink/80 px-3.5 backdrop-blur-md focus-within:border-flare">
          <Search size={18} className="shrink-0 text-mute" />
          <input
            value={filters.query}
            onChange={(e) => setFilters({ query: e.target.value })}
            placeholder="Café, mirante, cidade…"
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-mute"
            aria-label="Buscar destinos"
          />
          {filters.query && (
            <button aria-label="Limpar busca" onClick={() => setFilters({ query: '' })} className="text-mute">
              <X size={16} />
            </button>
          )}
        </label>
        <button
          type="button"
          onClick={() => setSheet({ kind: 'filters' })}
          className={cx('relative flex h-12 items-center gap-2 rounded-2xl border px-3.5 text-[14px] font-semibold backdrop-blur-md', nFilters ? 'border-flare bg-flare/15 text-chalk' : 'border-white/10 bg-ink/80')}
          aria-label="Filtros"
        >
          <SlidersHorizontal size={18} />
          <span className="hidden sm:inline">Filtros</span>
          {nFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-flare px-1 text-[12px] font-bold text-ink">{nFilters}</span>}
        </button>
        {!desktop && (
          <button
            type="button"
            onClick={() => setMode(mode === 'mapa' ? 'lista' : 'mapa')}
            className="flex h-12 items-center gap-2 rounded-2xl border border-white/10 bg-ink/80 px-3.5 text-[14px] font-semibold backdrop-blur-md"
            aria-label={mode === 'mapa' ? 'Ver em lista' : 'Ver no mapa'}
          >
            {mode === 'mapa' ? <List size={18} /> : <MapIcon size={18} />}
            <span className="hidden sm:inline">{mode === 'mapa' ? 'Lista' : 'Mapa'}</span>
          </button>
        )}
      </div>
      <DistanceChips base={base} className="-mx-4 px-4 lg:-mx-5 lg:px-5" />
      <CustomRangePanel filters={filters} />
    </div>
  )

  const sortBar = (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <span className="text-mute">
        <b className="font-semibold text-chalk">{ranked.length} destinos</b> · {rangeLabel}
      </span>
      <label className="relative flex items-center gap-1.5 text-chalk">
        <ArrowDownUp size={14} className="text-flare" />
        <select
          value={filters.sort}
          onChange={(e) => setFilters({ sort: e.target.value as SortKey })}
          className="appearance-none bg-transparent pr-1 text-[13px] font-semibold outline-none"
          aria-label="Ordenar"
        >
          {Object.entries(SORT_LABELS).map(([k, v]) => (
            <option key={k} value={k} className="bg-panel">
              {v}
            </option>
          ))}
        </select>
      </label>
    </div>
  )

  const categoryChips = (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:-mx-5 lg:px-5">
      {CATEGORIES.map((c) => {
        const on = filters.categories.includes(c)
        return (
          <Chip
            key={c}
            size="sm"
            active={on}
            icon={<CategoryIcon category={c} size={14} />}
            onClick={() => setFilters({ categories: on ? filters.categories.filter((x) => x !== c) : [...filters.categories, c] })}
          >
            {CATEGORY_PLURAL[c]}
          </Chip>
        )
      })}
    </div>
  )

  const empty = (
    <div className="rounded-3xl border border-dashed border-edge p-6 text-center">
      <p className="font-display text-[22px] font-semibold">Nada nessa faixa ainda</p>
      <p className="mt-1 text-[14px] text-mute">Tente ampliar a distância ou remover algum filtro.</p>
      <button onClick={() => setFilters({ preset: 'all', range: [0, 350] })} className="mt-4 text-[14px] font-semibold text-flare">
        Ver qualquer distância
      </button>
    </div>
  )

  const list = (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      {ranked.map((r) => (
        <div key={r.place.id} data-id={r.place.id} className={cx('rounded-[24px] transition', desktop && selected === r.place.id && 'ring-2 ring-flare')} onMouseEnter={() => desktop && setSelected(r.place.id)}>
          <FeatureCard place={r.place} reason={filters.sort === 'relevancia' ? r.reason : undefined} fit={r.fit} />
        </div>
      ))}
      {!ranked.length && empty}
      <DemoNote className="pb-4" />
    </div>
  )

  const map = (
    <MapView
      className="absolute inset-0"
      places={places}
      dimmed={dimmed}
      selectedId={selected}
      onSelect={selectPin}
      range={filters.range}
      fitKey={`${filters.range[0]}-${filters.range[1]}-${desktop}`}
      pad={desktop ? { top: 20, bottom: 20, left: 20, right: 20 } : { top: 170 + (filters.preset === 'custom' ? 86 : 0), bottom: 160 }}
    />
  )

  if (desktop) {
    const sel = ranked.find((r) => r.place.id === selected)
    return (
      <div className="flex h-full">
        <aside className="flex w-[440px] shrink-0 flex-col border-r border-edge bg-ink">
          <div className="space-y-3 border-b border-edge px-5 pt-6 pb-4">
            <div>
              <h1 className="font-display text-[34px] leading-none font-semibold">Para onde rodar hoje?</h1>
              <p className="mt-1.5 text-[14px] text-mute">Escolha quanto quer pilotar. O ranking se ajusta à distância.</p>
            </div>
            {header}
            {categoryChips}
            {sortBar}
          </div>
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-5 pt-4">
            {list}
          </div>
        </aside>
        <div className="relative min-w-0 flex-1">
          {map}
          {sel && (
            <div className="absolute bottom-5 left-5 z-40">
              <CompactCard place={sel.place} reason={sel.reason} active />
            </div>
          )}
          <Legend />
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full">
      {mode === 'mapa' ? (
        <>
          {map}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-40 bg-gradient-to-b from-ink via-ink/70 to-transparent px-4 pt-[max(env(safe-area-inset-top),14px)] pb-8">
            <div className="pointer-events-auto">{header}</div>
          </div>
          <div className="absolute inset-x-0 bottom-0 z-40">
            <div className="mx-4 mb-2 flex justify-start">
              <span className="rounded-full bg-ink/80 px-3 py-1.5 text-[12px] text-mute backdrop-blur-md">
                <b className="text-chalk">{ranked.length}</b> destinos · {rangeLabel} · {SORT_LABELS[filters.sort].toLowerCase()}
              </span>
            </div>
            <div ref={rail} onScroll={onRailScroll} className="no-scrollbar snap-row flex gap-3 overflow-x-auto px-4 pb-4">
              {ranked.map((r) => (
                <div key={r.place.id} data-id={r.place.id} className="snap-center">
                  <CompactCard place={r.place} reason={r.reason} active={selected === r.place.id} />
                </div>
              ))}
              {!ranked.length && <div className="w-full">{empty}</div>}
            </div>
          </div>
        </>
      ) : (
        <div className="h-full overflow-y-auto">
          <div className="sticky top-0 z-30 space-y-3 border-b border-edge bg-ink/95 px-4 pt-[max(env(safe-area-inset-top),14px)] pb-3 backdrop-blur-md">
            {header}
            {categoryChips}
            {sortBar}
          </div>
          <div className="px-4 pt-4 pb-6">{list}</div>
        </div>
      )}
    </div>
  )
}

function Legend() {
  return (
    <div className="absolute top-5 right-5 z-30 space-y-1.5 rounded-2xl border border-white/10 bg-ink/80 p-3 text-[12px] backdrop-blur-md">
      {[
        ['#ffb21f', '4,6+ pneus'],
        ['#ff7a1a', '4,0 a 4,5'],
        ['#9aa1a9', 'abaixo de 4 ou novo'],
      ].map(([c, l]) => (
        <div key={l} className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full border-2" style={{ borderColor: c }} />
          <span className="text-mute">{l}</span>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full border border-dashed border-flare" />
        <span className="text-mute">faixa escolhida</span>
      </div>
    </div>
  )
}
