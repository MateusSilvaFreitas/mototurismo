import { useMemo, useRef } from 'react'
import { ChevronLeft, ChevronRight, MapPin, Plus, Sparkles, Sun } from 'lucide-react'
import { FeatureCard, PosterCard } from '../components/DestinationCard'
import { Scene } from '../components/Scene'
import { Button, DemoNote } from '../components/ui'
import { RouteCard } from '../components/RouteCard'
import { SurveyCard } from '../components/SurveyCard'
import { ROUTES } from '../data/routes'
import type { Place } from '../data/types'
import { HOME } from '../data/destinations'
import { DEFAULT_FILTERS, rank } from '../lib/ranking'
import { useStore } from '../lib/store'

function Rail({ title, subtitle, items, wide }: { title: string; subtitle?: string; items: Place[]; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  if (!items.length) return null
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.8), behavior: 'smooth' })
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3 px-4 lg:px-10">
        <div>
          <h2 className="font-display text-[24px] leading-tight font-semibold text-balance">{title}</h2>
          {subtitle && <p className="text-[14px] text-mute">{subtitle}</p>}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label="Anterior" className="grid h-10 w-10 place-items-center rounded-full border border-edge hover:bg-panel">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => scroll(1)} aria-label="Próximo" className="grid h-10 w-10 place-items-center rounded-full border border-edge hover:bg-panel">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div
        ref={ref}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') scroll(1)
          if (e.key === 'ArrowLeft') scroll(-1)
        }}
        className="no-scrollbar snap-row flex gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 outline-none lg:scroll-px-10 lg:px-10"
      >
        {items.map((p) => (
          <PosterCard key={p.id} place={p} wide={wide} />
        ))}
      </div>
    </section>
  )
}

const QUICK: { label: string; preset: string[] }[] = [
  { label: 'Rodar 100–200 km', preset: ['d200'] },
  { label: 'Tomar um café', preset: ['cafe', 'd100'] },
  { label: 'Estrada bonita', preset: ['estrada', 'd200'] },
  { label: 'Estou com garupa', preset: ['garupa', 'semterra', 'd100'] },
]

export function Discover() {
  const { places, setSheet, setScreen } = useStore()
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'

  const s = useMemo(() => {
    const by = (f: (p: Place) => boolean, sort: (a: Place, b: Place) => number, n = 12) => places.filter(f).sort(sort).slice(0, n)
    const sunday = rank(
      places.filter((p) => p.distanceKm >= 60 && p.distanceKm <= 200 && p.rideWorth >= 3.6),
      { ...DEFAULT_FILTERS, range: [60, 200], preset: 'custom' },
    ).map((r) => r.place)
    return {
      near: by((p) => p.rating >= 4.5 && p.rideWorth >= 3.8 && p.distanceKm <= 130, (a, b) => a.distanceKm - b.distanceKm),
      cafes: by((p) => p.category === 'cafe', (a, b) => b.rideWorth - a.rideWorth),
      hidden: by((p) => !!p.hidden || (p.reviewCount > 0 && p.reviewCount < 25), (a, b) => b.rating - a.rating),
      views: by((p) => ['mirante', 'cachoeira', 'estrada'].includes(p.category), (a, b) => b.rating - a.rating),
      sunday: sunday.slice(0, 12),
      top: by((p) => p.reviewCount >= 50, (a, b) => b.rating - a.rating),
      popular: by(() => true, (a, b) => b.reviewCount - a.reviewCount),
      fresh: by((p) => !!p.isNew || !!p.userCreated, (a, b) => Number(!!b.userCreated) - Number(!!a.userCreated)),
      spotlight: places.find((p) => p.id === 'vale-araucarias') ?? places[0],
    }
  }, [places])

  return (
    <div className="h-full overflow-y-auto pb-28 lg:pb-12">
      {/* hero */}
      <header className="relative overflow-hidden">
        <Scene variant="road" palette={0} seed={7} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/30 to-ink" />
        <div className="relative px-4 pt-[max(env(safe-area-inset-top),20px)] pb-7 lg:px-10 lg:pt-10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] sm:text-[13px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/60 px-3 py-1.5 whitespace-nowrap backdrop-blur-md">
              <MapPin size={14} className="text-flare" />
              {HOME.label.split(' · ')[0]}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/60 px-3 py-1.5 whitespace-nowrap backdrop-blur-md">
              <Sun size={14} className="text-sun" />
              24° céu limpo <span className="text-mute">· simulado</span>
            </span>
          </div>
          <div className="mt-24 max-w-xl lg:mt-28">
            <p className="text-[15px] text-chalk/80">{greet}, Rafael.</p>
            <h1 className="font-display text-[44px] leading-[0.98] font-semibold text-balance lg:text-[56px]">O que você quer fazer hoje?</h1>
          </div>
          <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4">
            {QUICK.map((q) => (
              <button
                key={q.label}
                onClick={() => setSheet({ kind: 'suggest', preset: q.preset })}
                className="h-11 shrink-0 rounded-full border border-white/15 bg-ink/60 px-4 text-[14px] font-semibold whitespace-nowrap backdrop-blur-md hover:border-flare"
              >
                {q.label}
              </button>
            ))}
          </div>
          <Button className="mt-3 w-full sm:w-auto" onClick={() => setSheet({ kind: 'suggest' })}>
            <Sparkles size={18} />
            Montar um passeio pra mim
          </Button>
        </div>
      </header>

      <div className="space-y-9 pt-2">
        <div className="px-4 lg:px-10">
          <SurveyCard />
        </div>

        <Rail title="Imperdíveis perto de você" subtitle="Nota alta e vale a pilotagem, em até 130 km" items={s.near} />

        <section className="px-4 lg:px-10">
          <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <FeatureCard place={s.spotlight} />
            <div className="lg:pl-4">
              <span className="text-[13px] font-semibold text-go">Destaque da semana</span>
              <h2 className="mt-1 font-display text-[30px] leading-[1.02] font-semibold text-balance">A estrada é o destino</h2>
              <p className="mt-2 text-[15px] text-chalk/80">
                Algumas viagens não precisam de café no fim. {s.spotlight.name} recebeu {s.spotlight.reviewCount} avaliações e quase todo mundo diz o mesmo: vale uma viagem exclusiva.
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between gap-3 px-4 lg:px-10">
            <div>
              <h2 className="font-display text-[24px] leading-tight font-semibold">Rotas prontas para pilotar</h2>
              <p className="text-[14px] text-mute">Roteiros completos, do café ao mirante</p>
            </div>
            <button onClick={() => setScreen('passeios')} className="text-[14px] font-semibold whitespace-nowrap text-flare">
              Ver todas
            </button>
          </div>
          <div className="no-scrollbar snap-row flex gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 lg:scroll-px-10 lg:px-10">
            {ROUTES.slice(0, 8).map((r) => (
              <RouteCard key={r.id} route={r} className="w-[82vw] max-w-[340px] shrink-0" />
            ))}
          </div>
        </section>

        <Rail title="Cafés que valem uma viagem" subtitle="Ordenados por quanto a comunidade rodaria até eles" items={s.cafes} wide />
        <Rail title="Para um passeio de domingo" subtitle="Entre 60 e 200 km, ida e volta no mesmo dia" items={s.sunday} />
        <Rail title="Destinos escondidos" subtitle="Poucas avaliações, muita estrada" items={s.hidden} />
        <Rail title="Mirantes, cachoeiras e paisagens" items={s.views} wide />
        <Rail title="Mais bem avaliados pela comunidade" items={s.top} />
        <Rail title="Populares entre motociclistas" subtitle="Os mais visitados e comentados" items={s.popular} />
        <Rail title="Novos destinos cadastrados" items={s.fresh} />

        <section className="px-4 lg:px-10">
          <div className="relative overflow-hidden rounded-[28px] border border-edge">
            <Scene variant="overlook" palette={3} seed={5} className="absolute inset-0 h-full w-full opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/20" />
            <div className="relative max-w-md p-6">
              <h2 className="font-display text-[28px] leading-tight font-semibold">Conhece um lugar que ninguém conhece?</h2>
              <p className="mt-1 text-[15px] text-chalk/80">Cadastre e ajude outros motociclistas a descobrir.</p>
              <Button className="mt-4" onClick={() => setSheet({ kind: 'add' })}>
                <Plus size={18} />
                Cadastrar destino
              </Button>
            </div>
          </div>
          <DemoNote className="mt-4" />
        </section>
      </div>
    </div>
  )
}

