import { useState } from 'react'
import { Coffee, Flag, Gauge, MapPin, Mountain, PenLine, RotateCcw, Sparkles, Plus, type LucideIcon } from 'lucide-react'
import { Scene } from '../components/Scene'
import { RowCard } from '../components/DestinationCard'
import { worthColor } from '../components/RideWorth'
import { TireRow } from '../components/Tire'
import { Button, Cover, DemoNote } from '../components/ui'
import { SurveyCard } from '../components/SurveyCard'
import type { Place } from '../data/types'
import { cx, fmtInt, relDate, WORTH_LABELS } from '../lib/format'
import { useStore } from '../lib/store'

type Tab = 'avaliacoes' | 'fotos' | 'cadastrados' | 'passeios'

export function Profile() {
  const { visited, userReviews, favorites, savedTrips, userDestinations, byId, resetDemo, setSheet, openDetail } = useStore()
  const [tab, setTab] = useState<Tab>('avaliacoes')
  const visitedPlaces = visited.map((id) => byId.get(id)).filter(Boolean) as Place[]
  const reviewedKm = userReviews.reduce((s, r) => s + (byId.get(r.destId)?.distanceKm ?? 0) * 2, 0)
  const km = 3420 + reviewedKm
  const nReviews = 14 + userReviews.length
  const cafes = visitedPlaces.filter((p) => p.category === 'cafe').length

  const stats = [
    [visited.length, 'destinos visitados'],
    [nReviews, 'avaliações'],
    [fmtInt(km), 'km explorados'],
    [favorites.length, 'favoritos'],
  ]

  const achievements: { icon: LucideIcon; title: string; desc: string; cur: number; goal: number }[] = [
    { icon: Flag, title: 'Primeiro destino', desc: 'Visite e avalie um destino', cur: Math.min(1, visited.length), goal: 1 },
    { icon: Coffee, title: 'Explorador de cafés', desc: 'Visite 6 cafeterias diferentes', cur: cafes, goal: 6 },
    { icon: MapPin, title: '10 destinos visitados', desc: 'Conheça 10 lugares', cur: visited.length, goal: 10 },
    { icon: Gauge, title: '1.000 km explorados', desc: 'Some 1.000 km em passeios', cur: km, goal: 1000 },
    { icon: Sparkles, title: 'Descobridor', desc: 'Cadastre um destino novo', cur: userDestinations.length, goal: 1 },
    { icon: Mountain, title: 'Serra acima', desc: 'Visite 3 destinos a mais de 150 km', cur: visitedPlaces.filter((p) => p.distanceKm > 150).length, goal: 3 },
    { icon: PenLine, title: 'Voz da estrada', desc: 'Publique 25 avaliações', cur: nReviews, goal: 25 },
  ]

  // histórico fictício de avaliações do perfil (demonstrativo)
  const history = ['curvas-itapocu', 'cafe-da-serra', 'parada-do-tropeiro'].map((id) => byId.get(id)).filter(Boolean) as Place[]

  return (
    <div className="h-full overflow-y-auto pb-28 lg:pb-10">
      <div className="relative h-[190px] lg:h-[240px]">
        <Scene variant="road" palette={2} seed={900} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-ink" />
      </div>
      <div className="relative mx-auto max-w-4xl px-4 lg:px-10">
        <div className="-mt-14 flex items-end gap-4">
          <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full border-4 border-ink bg-gradient-to-br from-flare to-sun font-display text-[36px] font-bold text-ink">
            RK
          </div>
          <div className="min-w-0 pb-1">
            <h1 className="font-display text-[32px] leading-none font-semibold">Rafael Kuhn</h1>
            <p className="mt-1 text-[14px] text-mute">Blumenau · Vale do Itajaí</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
          <span className="rounded-full bg-panel px-3 py-1.5">
            <b>Triumph Tiger 900 GT</b> <span className="text-mute">· 2023</span>
          </span>
          <span className="rounded-full bg-panel px-3 py-1.5 text-mute">Pilota desde 2014</span>
          <span className="rounded-full bg-panel px-3 py-1.5 text-mute">Prefere curvas e cafés</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {stats.map(([v, l]) => (
            <div key={l} className="rounded-[20px] bg-panel p-4">
              <div className="font-display text-[34px] leading-none font-semibold">{v}</div>
              <div className="mt-1 text-[13px] text-mute">{l}</div>
            </div>
          ))}
        </div>

        <section className="mt-8">
          <h2 className="mb-3 font-display text-[24px] font-semibold">Conquistas</h2>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-3">
            {achievements.map((a) => {
              const done = a.cur >= a.goal
              const pct = Math.min(100, (a.cur / a.goal) * 100)
              return (
                <div key={a.title} className={cx('flex w-[240px] shrink-0 items-center gap-3 rounded-[20px] p-3.5 sm:w-auto', done ? 'bg-panel' : 'bg-panel/50')}>
                  <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', done ? 'bg-sun text-ink' : 'border border-edge text-mute')}>
                    <a.icon size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={cx('text-[14px] font-semibold', !done && 'text-chalk/70')}>{a.title}</div>
                    <div className="truncate text-[12px] text-mute">{done ? 'Conquistada' : a.desc}</div>
                    {!done && (
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-edge">
                          <div className="h-full rounded-full bg-flare" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] text-mute">
                          {fmtInt(Math.min(a.cur, a.goal))}/{fmtInt(a.goal)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="mt-8">
          <div className="no-scrollbar flex gap-5 overflow-x-auto border-b border-edge text-[15px]">
            {(
              [
                ['avaliacoes', 'Avaliações'],
                ['fotos', 'Fotos'],
                ['passeios', 'Passeios'],
                ['cadastrados', 'Cadastrados'],
              ] as [Tab, string][]
            ).map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={cx('-mb-px shrink-0 border-b-2 pb-2.5 font-semibold', tab === k ? 'border-flare' : 'border-transparent text-mute')}>
                {l}
              </button>
            ))}
          </div>

          <div className="pt-4">
            {tab === 'avaliacoes' && (
              <div className="space-y-2">
                {[...userReviews].reverse().map((r) => {
                  const p = byId.get(r.destId)
                  if (!p) return null
                  return <ReviewRow key={r.id} place={p} rating={r.rating} worth={r.worth} text={r.text} date={r.date} onOpen={() => openDetail(p.id)} />
                })}
                {history.map((p, i) => (
                  <ReviewRow key={p.id} place={p} rating={[5, 5, 4][i]} worth={[5, 4, 3][i]} text={['Melhor sequência de curvas da região.', 'Café impecável. Volto no inverno.', 'Almoço honesto no caminho.'][i]} date={new Date(Date.now() - (i + 1) * 21 * 86400000).toISOString()} onOpen={() => openDetail(p.id)} />
                ))}
                <p className="pt-1 text-[12px] text-mute">+ {nReviews - userReviews.length - history.length} avaliações anteriores (fictícias)</p>
              </div>
            )}
            {tab === 'fotos' && (
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                {userReviews.filter((r) => r.photo).map((r) => (
                  <img key={r.id} src={r.photo} alt="" className="aspect-square w-full rounded-xl object-cover" />
                ))}
                {visitedPlaces.slice(0, 11).map((p, i) => (
                  <button key={p.id} onClick={() => openDetail(p.id)} className="aspect-square overflow-hidden rounded-xl" aria-label={p.name}>
                    <Cover place={p} variantSeed={(i % 3) + 2} />
                  </button>
                ))}
              </div>
            )}
            {tab === 'passeios' && (
              <div className="space-y-2">
                {savedTrips.map((t) => (
                  <div key={t.id} className="flex items-center justify-between rounded-[18px] bg-panel p-4">
                    <div>
                      <div className="text-[15px] font-semibold">{t.name}</div>
                      <div className="text-[12px] text-mute">
                        {t.km} km · {t.stops.length} paradas · {relDate(t.createdAt)}
                      </div>
                    </div>
                    <Flag size={18} className="text-flare" />
                  </div>
                ))}
              </div>
            )}
            {tab === 'cadastrados' && (
              <div>
                {userDestinations.length ? (
                  userDestinations.map((d) => {
                    const p = byId.get(d.id)
                    return p ? <RowCard key={d.id} place={p} /> : null
                  })
                ) : (
                  <div className="rounded-[22px] border border-dashed border-edge p-6 text-center">
                    <p className="text-[15px] font-semibold">Você ainda não cadastrou destinos</p>
                    <p className="mt-1 text-[13px] text-mute">Cadastre um lugar novo e desbloqueie a conquista Descobridor.</p>
                    <Button className="mt-4" onClick={() => setSheet({ kind: 'add' })}>
                      <Plus size={18} /> Cadastrar destino
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <SurveyCard className="mt-10" />

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-5">
          <DemoNote />
          <button onClick={resetDemo} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-mute hover:text-chalk">
            <RotateCcw size={14} /> Restaurar dados demonstrativos
          </button>
        </div>
      </div>
    </div>
  )
}

function ReviewRow({ place, rating, worth, text, date, onOpen }: { place: Place; rating: number; worth: number; text: string; date: string; onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex w-full gap-3 rounded-[20px] bg-panel p-3 text-left">
      <span className="h-14 w-14 shrink-0 overflow-hidden rounded-xl">
        <Cover place={place} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-[15px] font-semibold">{place.name}</span>
          <span className="shrink-0 text-[12px] text-mute">{relDate(date)}</span>
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-2">
          <TireRow value={rating} size={12} />
          <span className="text-[12px] font-semibold" style={{ color: worthColor(worth) }}>
            {WORTH_LABELS[worth]}
          </span>
        </span>
        {text && <span className="mt-1 block truncate text-[13px] text-chalk/75">{text}</span>}
      </span>
    </button>
  )
}
