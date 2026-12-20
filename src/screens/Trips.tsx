import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Bookmark, Compass, GripVertical, House, Play, Sparkles, Trash2, X } from 'lucide-react'
import { CATEGORY_LABEL, HOME } from '../data/destinations'
import type { Place } from '../data/types'
import { MapView } from '../components/MapView'
import { Button, CategoryIcon, Chip, Cover, DemoNote } from '../components/ui'
import { RouteCard } from '../components/RouteCard'
import { ROUTES, type CuratedRoute } from '../data/routes'

const ROUTE_FILTERS: { id: string; label: string; test: (r: CuratedRoute) => boolean }[] = [
  { id: 'all', label: 'Todas', test: () => true },
  { id: 'meio', label: 'Meio dia', test: (r) => r.duration === 'Meio dia' },
  { id: 'dia', label: 'Dia inteiro', test: (r) => r.duration === 'Dia inteiro' },
  { id: 'viagem', label: 'Fim de semana ou mais', test: (r) => r.duration === 'Fim de semana' || r.duration === '3 dias' },
  { id: 'iniciante', label: 'Para iniciantes', test: (r) => r.level === 'Iniciante' },
  { id: 'terra', label: 'Com terra', test: (r) => r.tags.some((t) => /terra|trail/i.test(t)) },
]
import { cx, duration, WEEKDAYS } from '../lib/format'
import { useStore } from '../lib/store'
import { routeLegs } from '../lib/suggest'

export function Trips() {
  const { trip, byId, roundTrip, setRoundTrip, removeFromTrip, moveStop, setTrip, saveTrip, savedTrips, deleteSavedTrip, setSheet, setScreen, toast, openDetail } = useStore()
  const stops = trip.map((id) => byId.get(id)).filter(Boolean) as Place[]
  const { legs, km, min } = useMemo(() => routeLegs(stops, roundTrip), [stops, roundTrip])
  const [drag, setDrag] = useState<number | null>(null)
  const [routeFilter, setRouteFilter] = useState('all')
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const stayMin = stops.length * 50
  const points = [HOME, ...stops, ...(roundTrip && stops.length ? [HOME] : [])]

  const map = (
    <MapView
      className="h-full w-full"
      places={stops}
      route={{ ids: stops.map((s) => s.id), points }}
      fitTo={stops.length ? 'points' : 'home'}
      fitPoints={[HOME, ...stops]}
      fitKey={trip.join(',') + roundTrip}
      pad={{ top: 30, bottom: 30, left: 30, right: 30 }}
      onSelect={(id) => id && openDetail(id)}
    />
  )

  const stats = (
    <div className="grid grid-cols-3 divide-x divide-edge rounded-[22px] bg-panel py-3.5">
      {[
        [`${km}`, 'km estimados'],
        [duration(min), 'pilotando'],
        [`${stops.length}`, stops.length === 1 ? 'parada' : 'paradas'],
      ].map(([v, l]) => (
        <div key={l} className="px-3 text-center">
          <div className="font-display text-[28px] leading-none font-semibold">{v}</div>
          <div className="mt-1 text-[12px] text-mute">{l}</div>
        </div>
      ))}
    </div>
  )

  const Endpoint = ({ label }: { label: string }) => (
    <div className="flex items-center gap-3 py-1">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#4fa8ff]/15 text-[#4fa8ff]">
        <House size={17} />
      </span>
      <div>
        <div className="text-[15px] font-semibold">{label}</div>
        <div className="text-[12px] text-mute">{HOME.label}</div>
      </div>
    </div>
  )

  const LegLine = ({ i }: { i: number }) =>
    legs[i] ? (
      <div className="flex items-center gap-3 py-1 pl-[17px]">
        <span className="h-7 border-l-2 border-dashed border-flare/50" />
        <span className="text-[12px] text-mute">
          {legs[i].km} km · {duration(legs[i].min)}
        </span>
      </div>
    ) : null

  const list = (
    <div>
      <Endpoint label="Saída" />
      {stops.map((p, i) => (
        <div key={p.id}>
          <LegLine i={i} />
          <div
            draggable
            onDragStart={() => setDrag(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (drag !== null && drag !== i) moveStop(drag, i)
              setDrag(null)
            }}
            onDragEnd={() => setDrag(null)}
            className={cx('flex items-center gap-2 rounded-[20px] bg-panel p-2 transition', drag === i && 'opacity-50 ring-2 ring-flare')}
          >
            <GripVertical size={16} className="hidden shrink-0 cursor-grab text-mute lg:block" />
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-flare font-display text-[15px] font-bold text-ink">{i + 1}</span>
            <button onClick={() => openDetail(p.id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                <Cover place={p} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                <span className="flex items-center gap-1 text-[12px] text-mute">
                  <CategoryIcon category={p.category} size={12} className="text-flare" />
                  <span className="truncate">
                    {CATEGORY_LABEL[p.category]} · {p.city}
                  </span>
                </span>
              </span>
            </button>
            <div className="flex shrink-0">
              <button aria-label="Mover para cima" disabled={i === 0} onClick={() => moveStop(i, i - 1)} className="grid h-9 w-8 place-items-center text-mute hover:text-chalk disabled:opacity-25">
                <ArrowUp size={16} />
              </button>
              <button aria-label="Mover para baixo" disabled={i === stops.length - 1} onClick={() => moveStop(i, i + 1)} className="grid h-9 w-8 place-items-center text-mute hover:text-chalk disabled:opacity-25">
                <ArrowDown size={16} />
              </button>
              <button aria-label="Remover parada" onClick={() => removeFromTrip(p.id)} className="grid h-9 w-8 place-items-center text-mute hover:text-warn">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
      {roundTrip && stops.length > 0 && (
        <>
          <LegLine i={stops.length} />
          <Endpoint label="Volta para casa" />
        </>
      )}
    </div>
  )

  const empty = (
    <div className="rounded-[24px] border border-dashed border-edge p-6 text-center">
      <p className="font-display text-[24px] font-semibold">Seu passeio está vazio</p>
      <p className="mt-1 text-[14px] text-mute">Adicione destinos pelo mapa ou deixe a gente sugerir um roteiro.</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Button variant="soft" onClick={() => setScreen('explorar')}>
          <Compass size={18} /> Explorar
        </Button>
        <Button onClick={() => setSheet({ kind: 'suggest' })}>
          <Sparkles size={18} /> Sugerir passeio
        </Button>
      </div>
    </div>
  )

  return (
    <div className="h-full overflow-y-auto pb-28 lg:pb-10">
      <div className="mx-auto max-w-6xl px-4 pt-[max(env(safe-area-inset-top),20px)] lg:px-10 lg:pt-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[38px] leading-none font-semibold">Seu passeio</h1>
            <p className="mt-1.5 text-[14px] text-mute">{stops.length ? ['Blumenau', ...stops.map((s) => s.city.split(' → ')[0]), ...(roundTrip ? ['Blumenau'] : [])].filter((c, i, a) => c !== a[i - 1]).join(' → ') : 'Monte um roteiro com as paradas que valem a pilotagem.'}</p>
          </div>
          <Button variant="soft" className="hidden sm:inline-flex" onClick={() => setSheet({ kind: 'suggest' })}>
            <Sparkles size={18} /> Sugerir
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
            <div className="h-[280px] overflow-hidden rounded-[24px] border border-edge lg:h-[520px]">{map}</div>
            {stops.length > 0 && stats}
            {stops.length > 0 && <p className="text-[12px] text-mute">Distâncias e tempos estimados (simulados). Somando ~{duration(stayMin)} de paradas, o passeio leva cerca de {duration(min + stayMin)}.</p>}
          </div>

          <div className="space-y-4">
            {stops.length ? (
              <>
                <label className="flex items-center justify-between rounded-[20px] bg-panel px-4 py-3">
                  <span className="text-[15px] font-semibold">Voltar para casa no fim</span>
                  <input type="checkbox" checked={roundTrip} onChange={(e) => setRoundTrip(e.target.checked)} className="peer sr-only" />
                  <span className={cx('relative h-7 w-12 rounded-full transition-colors', roundTrip ? 'bg-flare' : 'bg-edge')}>
                    <span className={cx('absolute top-1 h-5 w-5 rounded-full bg-chalk transition-all', roundTrip ? 'left-6' : 'left-1')} />
                  </span>
                </label>
                {list}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Button variant="soft" onClick={() => setNaming(true)}>
                    <Bookmark size={18} /> Salvar
                  </Button>
                  <Button onClick={() => toast('Navegação iniciada no app de mapas (simulado)', 'info')}>
                    <Play size={18} /> Iniciar
                  </Button>
                </div>
                {naming && (
                  <form
                    className="flex animate-fade gap-2"
                    onSubmit={(e) => {
                      e.preventDefault()
                      saveTrip(name.trim() || `Passeio de ${WEEKDAYS[new Date().getDay()]}`, km)
                      setNaming(false)
                      setName('')
                    }}
                  >
                    <input
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={`Passeio de ${WEEKDAYS[new Date().getDay()]}`}
                      className="h-12 min-w-0 flex-1 rounded-2xl border border-edge bg-panel2 px-3.5 outline-none focus:border-flare"
                    />
                    <Button type="submit">Salvar</Button>
                    <button type="button" aria-label="Cancelar" onClick={() => setNaming(false)} className="grid h-12 w-12 place-items-center rounded-2xl bg-panel2 text-mute">
                      <X size={18} />
                    </button>
                  </form>
                )}
                <button onClick={() => setTrip([])} className="w-full py-2 text-[14px] font-semibold text-mute hover:text-warn">
                  Limpar passeio
                </button>
              </>
            ) : (
              empty
            )}

            <section className="pt-4">
              <h2 className="mb-3 font-display text-[24px] font-semibold">Passeios salvos</h2>
              {savedTrips.length === 0 && <p className="text-[14px] text-mute">Nenhum passeio salvo ainda.</p>}
              <div className="space-y-2">
                {savedTrips.map((t) => {
                  const ps = t.stops.map((id) => byId.get(id)).filter(Boolean) as Place[]
                  return (
                    <div key={t.id} className="flex items-center gap-3 rounded-[20px] bg-panel p-3">
                      <div className="flex -space-x-3">
                        {ps.slice(0, 3).map((p) => (
                          <span key={p.id} className="h-11 w-11 overflow-hidden rounded-full border-2 border-panel">
                            <Cover place={p} />
                          </span>
                        ))}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[15px] font-semibold">{t.name}</div>
                        <div className="text-[12px] text-mute">
                          {t.km} km · {ps.length} paradas
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setTrip(t.stops)
                          toast(`"${t.name}" carregado`, 'info')
                        }}
                        className="h-9 rounded-full bg-panel2 px-3.5 text-[13px] font-semibold hover:bg-flare hover:text-ink"
                      >
                        Abrir
                      </button>
                      <button aria-label="Excluir passeio salvo" onClick={() => deleteSavedTrip(t.id)} className="grid h-9 w-9 place-items-center text-mute hover:text-warn">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )
                })}
              </div>
              <DemoNote className="mt-4" />
            </section>
          </div>
        </div>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[30px] leading-none font-semibold">Rotas prontas</h2>
              <p className="mt-1.5 text-[14px] text-mute">Roteiros testados pela comunidade. Toque em “Pilotar esta rota” para carregar no seu passeio.</p>
            </div>
          </div>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
            {ROUTE_FILTERS.map((f) => (
              <Chip key={f.id} size="sm" active={routeFilter === f.id} onClick={() => setRouteFilter(f.id)}>
                {f.label} · {ROUTES.filter(f.test).length}
              </Chip>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {ROUTES.filter(ROUTE_FILTERS.find((f) => f.id === routeFilter)!.test).map((r) => (
              <RouteCard key={r.id} route={r} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
