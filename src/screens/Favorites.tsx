import { useMemo, useState } from 'react'
import { Heart, Plus } from 'lucide-react'
import { CATEGORY_PLURAL } from '../data/destinations'
import type { Category, Place } from '../data/types'
import { RowCard } from '../components/DestinationCard'
import { WorthPill } from '../components/RideWorth'
import { Button, CategoryIcon, Chip, DemoNote } from '../components/ui'
import { useStore } from '../lib/store'

type Sort = 'recentes' | 'distancia' | 'nota'

export function Favorites() {
  const { favorites, byId, setScreen, addToTrip } = useStore()
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [sort, setSort] = useState<Sort>('recentes')
  const items = favorites.map((id) => byId.get(id)).filter(Boolean) as Place[]
  const cats = [...new Set(items.map((p) => p.category))]
  const shown = useMemo(() => {
    const l = items.filter((p) => cat === 'all' || p.category === cat)
    if (sort === 'distancia') l.sort((a, b) => a.distanceKm - b.distanceKm)
    if (sort === 'nota') l.sort((a, b) => b.rating - a.rating)
    return l
  }, [items, cat, sort])

  return (
    <div className="h-full overflow-y-auto pb-28 lg:pb-10">
      <div className="mx-auto max-w-3xl px-4 pt-[max(env(safe-area-inset-top),20px)] lg:px-10 lg:pt-10">
        <h1 className="font-display text-[38px] leading-none font-semibold">Favoritos</h1>
        <p className="mt-1.5 text-[14px] text-mute">{items.length} destinos salvos para quando der vontade de rodar.</p>

        {items.length > 0 ? (
          <>
            <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4">
              <Chip size="sm" active={cat === 'all'} onClick={() => setCat('all')}>
                Todos · {items.length}
              </Chip>
              {cats.map((c) => (
                <Chip key={c} size="sm" active={cat === c} icon={<CategoryIcon category={c} size={14} />} onClick={() => setCat(c)}>
                  {CATEGORY_PLURAL[c]} · {items.filter((p) => p.category === c).length}
                </Chip>
              ))}
            </div>
            <div className="mt-4 flex gap-4 border-b border-edge text-[14px]">
              {(['recentes', 'distancia', 'nota'] as Sort[]).map((s) => (
                <button key={s} onClick={() => setSort(s)} className={`-mb-px border-b-2 pb-2 font-semibold ${sort === s ? 'border-flare text-chalk' : 'border-transparent text-mute'}`}>
                  {{ recentes: 'Recentes', distancia: 'Mais perto', nota: 'Melhor nota' }[s]}
                </button>
              ))}
            </div>
            <div className="mt-2 divide-y divide-edge/60">
              {shown.map((p) => (
                <div key={p.id} className="py-1">
                  <RowCard place={p} />
                  <div className="flex items-center gap-2 pb-2 pl-[90px]">
                    <WorthPill value={p.rideWorth} short className="py-0.5 text-[12px]" />
                    <button onClick={() => addToTrip(p.id)} className="ml-auto inline-flex h-8 items-center gap-1 rounded-full bg-panel2 px-3 text-[12px] font-semibold hover:bg-flare hover:text-ink">
                      <Plus size={14} /> Passeio
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-10 rounded-[24px] border border-dashed border-edge p-8 text-center">
            <Heart size={28} className="mx-auto text-flare" />
            <p className="mt-3 font-display text-[24px] font-semibold">Nada salvo ainda</p>
            <p className="mt-1 text-[14px] text-mute">Toque no coração de qualquer destino para guardar aqui.</p>
            <Button className="mt-4" onClick={() => setScreen('explorar')}>
              Explorar destinos
            </Button>
          </div>
        )}
        <DemoNote className="mt-6" />
      </div>
    </div>
  )
}
