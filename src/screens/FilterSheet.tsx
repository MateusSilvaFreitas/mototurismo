import { useMemo } from 'react'
import { CATEGORIES, CATEGORY_PLURAL } from '../data/destinations'
import { DualRange } from '../components/DistanceControls'
import { Button, CategoryIcon, Chip, Sheet } from '../components/ui'
import { PRICE_LABEL, priceSigns } from '../lib/format'
import {
  EXPERIENCE_OPTS,
  OTHER_OPTS,
  ROAD_OPTS,
  SORT_LABELS,
  STRUCTURE_OPTS,
  inRange,
  passesFilters,
  type Filters,
  type SortKey,
} from '../lib/ranking'
import { useStore } from '../lib/store'

type ListKey = 'experience' | 'structure' | 'road' | 'others'

export function FilterSheet() {
  const { sheet, setSheet, filters, setFilters, resetFilters, places } = useStore()
  const open = sheet?.kind === 'filters'
  const count = useMemo(() => places.filter((p) => passesFilters(p, filters) && inRange(p, filters.range)).length, [places, filters])

  const toggle = (key: ListKey, id: string) => {
    const cur = filters[key] as string[]
    setFilters({ [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } as Partial<Filters>)
  }

  const group = (title: string, key: ListKey, opts: { id: string; label: string }[]) => (
    <section className="space-y-2.5">
      <h3 className="text-[13px] font-semibold text-mute">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {opts.map((o) => (
          <Chip key={o.id} size="sm" active={(filters[key] as string[]).includes(o.id)} onClick={() => toggle(key, o.id)}>
            {o.label}
          </Chip>
        ))}
      </div>
    </section>
  )

  return (
    <Sheet
      open={open}
      onClose={() => setSheet(null)}
      title="Filtros"
      tall
      footer={
        <div className="flex gap-3">
          <Button variant="ghost" onClick={resetFilters}>
            Limpar
          </Button>
          <Button className="flex-1" onClick={() => setSheet(null)}>
            Ver {count} {count === 1 ? 'destino' : 'destinos'}
          </Button>
        </div>
      }
    >
      <div className="space-y-6 pt-1">
        <section className="space-y-2">
          <div className="flex items-baseline justify-between">
            <h3 className="text-[13px] font-semibold text-mute">Distância de casa</h3>
            <span className="font-display text-[20px] font-semibold">
              {filters.range[0]}–{filters.range[1]} km
            </span>
          </div>
          <DualRange value={filters.range} onChange={(range) => setFilters({ range, preset: 'custom' })} />
          <div className="flex justify-between text-[12px] text-mute">
            <span>0 km</span>
            <span>350 km</span>
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="text-[13px] font-semibold text-mute">Ordenar por</h3>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
              <Chip key={k} size="sm" active={filters.sort === k} onClick={() => setFilters({ sort: k })}>
                {SORT_LABELS[k]}
              </Chip>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="text-[13px] font-semibold text-mute">Categoria</h3>
          <div className="flex flex-wrap gap-2">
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
        </section>

        {group('Experiência', 'experience', EXPERIENCE_OPTS)}
        {group('Estrutura', 'structure', STRUCTURE_OPTS)}
        {group('Estrada', 'road', ROAD_OPTS)}

        <section className="space-y-2.5">
          <h3 className="text-[13px] font-semibold text-mute">Preço</h3>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((p) => {
              const on = filters.price.includes(p)
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilters({ price: on ? filters.price.filter((x) => x !== p) : [...filters.price, p] })}
                  className={`rounded-2xl border px-3 py-2.5 text-left transition-colors ${on ? 'border-flare bg-flare/15' : 'border-edge bg-panel2'}`}
                >
                  <div className="font-display text-[18px] font-semibold text-sun">{priceSigns(p)}</div>
                  <div className="text-[13px]">{PRICE_LABEL[p]}</div>
                </button>
              )
            })}
          </div>
        </section>

        {group('Outros', 'others', OTHER_OPTS.map((o) => (o.id === 'aberto' ? { ...o, label: 'Aberto agora (simulado)' } : o)))}
      </div>
    </Sheet>
  )
}
