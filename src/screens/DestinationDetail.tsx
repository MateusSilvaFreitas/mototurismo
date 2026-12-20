import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Armchair,
  ChevronDown,
  ChevronLeft,
  CircleParking,
  Clock,
  Gauge,
  Heart,
  MapPin,
  Mountain,
  Navigation,
  PenLine,
  Plus,
  Share2,
  ShieldCheck,
  Toilet,
  Users,
  Waypoints,
  Check,
} from 'lucide-react'
import { CATEGORY_LABEL, HOME } from '../data/destinations'
import type { Place } from '../data/types'
import { DistanceBadge } from '../components/DestinationCard'
import { MapView } from '../components/MapView'
import { WorthGauge, worthColor } from '../components/RideWorth'
import { TireRating, TireRow } from '../components/Tire'
import { Button, CategoryIcon, Cover, DemoNote } from '../components/ui'
import { cx, duration, fmt1, fmtInt, hourStr, PRICE_LABEL, priceSigns, relDate, TIRE_LABELS, WEEKDAYS, WORTH_LABELS, worthLevel } from '../lib/format'
import { useStore } from '../lib/store'

const CRITERIA: { key: keyof Place['breakdown']; label: string; w: number }[] = [
  { key: 'experiencia', label: 'Experiência no local', w: 30 },
  { key: 'qualidade', label: 'Café, comida ou atração', w: 25 },
  { key: 'estrutura', label: 'Estrutura', w: 15 },
  { key: 'seguranca', label: 'Segurança', w: 15 },
  { key: 'custo', label: 'Custo-benefício', w: 15 },
]

export function DestinationDetail() {
  const { detailId, openDetail, byId } = useStore()
  const place = detailId ? byId.get(detailId) : undefined
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [detailId])
  useEffect(() => {
    if (!place) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && openDetail(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [place, openDetail])
  if (!place) return null
  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label={place.name}>
      <div className="absolute inset-0 hidden animate-fade bg-black/60 lg:block" onClick={() => openDetail(null)} />
      <div ref={scroller} className="relative h-full w-full animate-rise overflow-y-auto bg-ink lg:max-w-[600px] lg:border-l lg:border-edge">
        <Body place={place} />
      </div>
    </div>
  )
}

function Body({ place }: { place: Place }) {
  const { openDetail, favorites, toggleFavorite, addToTrip, trip, setSheet, toast } = useStore()
  const fav = favorites.includes(place.id)
  const inTrip = trip.includes(place.id)
  const [weekOpen, setWeekOpen] = useState(false)
  const today = new Date().getDay()
  const h = place.hours[today]
  const always = place.hours.every((x) => x && x[0] === 0 && x[1] === 24)
  const b = place.breakdown

  const indicators = [
    { icon: CircleParking, label: 'Estacionamento para motos', ok: place.amenities.motoParking, value: place.amenities.motoParking ? 'Sim' : 'Não informado' },
    { icon: ShieldCheck, label: 'Segurança do local', ok: b.seguranca >= 4, value: `${fmt1(b.seguranca)} / 5` },
    { icon: Gauge, label: place.road.surface === 'terra' ? 'Qualidade do piso' : 'Qualidade do asfalto', ok: place.road.quality >= 4, value: ['', 'Ruim', 'Irregular', 'Regular', 'Bom', 'Excelente'][place.road.quality] },
    { icon: Waypoints, label: 'Tipo de via', ok: place.road.surface === 'asfalto', value: { asfalto: 'Pavimentada', terra: 'Terra', misto: 'Asfalto + terra' }[place.road.surface] },
    { icon: Mountain, label: 'Estrada agradável', ok: place.road.scenic || place.road.curves, value: place.road.scenic && place.road.curves ? 'Curvas e paisagem' : place.road.scenic ? 'Paisagem' : place.road.curves ? 'Curvas' : 'Trajeto comum' },
    { icon: Users, label: 'Adequado para garupa', ok: place.amenities.pillion, value: place.amenities.pillion ? 'Sim' : 'Pouco conforto' },
    { icon: Toilet, label: 'Banheiro', ok: place.amenities.bathroom, value: place.amenities.bathroom ? 'Disponível' : 'Não há' },
    { icon: Armchair, label: 'Estrutura de descanso', ok: place.amenities.rest, value: place.amenities.rest ? 'Sim' : 'Não há' },
  ]

  const photos = place.photos?.length ? place.photos.length : 0
  const gallery = Array.from({ length: 6 }, (_, i) => i)

  return (
    <article className="pb-28 lg:pb-10">
      {/* capa */}
      <div className="relative h-[340px] lg:h-[300px]">
        <Cover place={place} className="absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-ink/40" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 pt-[max(env(safe-area-inset-top),16px)]">
          <button onClick={() => openDetail(null)} aria-label="Voltar" className="grid h-11 w-11 place-items-center rounded-full bg-ink/70 backdrop-blur-md">
            <ChevronLeft size={22} />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => toast('Link copiado (simulado)', 'info')}
              aria-label="Compartilhar"
              className="grid h-11 w-11 place-items-center rounded-full bg-ink/70 backdrop-blur-md"
            >
              <Share2 size={18} />
            </button>
            <button onClick={() => toggleFavorite(place.id)} aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'} aria-pressed={fav} className="grid h-11 w-11 place-items-center rounded-full bg-ink/70 backdrop-blur-md">
              <Heart size={18} className={fav ? 'fill-flare text-flare' : ''} />
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-4">
          <div className="mb-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1 text-[13px] font-semibold backdrop-blur-md">
              <CategoryIcon category={place.category} size={14} className="text-flare" />
              {CATEGORY_LABEL[place.category]}
            </span>
            <DistanceBadge place={place} />
            {place.isNew && <span className="rounded-full bg-go px-2.5 py-1 text-[12px] font-bold text-ink">Novo</span>}
          </div>
          <h1 className="font-display text-[40px] leading-[1] font-semibold text-balance">{place.name}</h1>
        </div>
      </div>

      <div className="space-y-7 px-5 pt-3">
        <div className="space-y-2">
          <p className="flex items-start gap-1.5 text-[14px] text-mute">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            {place.address}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <TireRating value={place.rating} count={place.reviewCount} size={18} />
            {place.reviewCount > 0 && <span className="text-[13px] text-sun">{TIRE_LABELS[Math.round(place.rating)]}</span>}
          </div>
        </div>

        {/* Vale a pilotagem — destaque */}
        <section className="rounded-[24px] border p-4" style={{ borderColor: `${worthColor(place.rideWorth)}55`, background: `linear-gradient(135deg, ${worthColor(place.rideWorth)}14, transparent 60%)` }}>
          <WorthGauge value={place.rideWorth} votes={place.worthVotes} />
          <p className="mt-3 border-t border-white/10 pt-3 text-[14px] text-chalk/85">
            Daqui são <b>{place.distanceKm} km</b> (cerca de {duration(place.driveMin)} de pilotagem).{' '}
            {worthLevel(place.rideWorth) === 0
              ? 'Ainda não há votos — a sua avaliação vai definir esse indicador.'
              : worthLevel(place.rideWorth) >= 4
              ? 'A comunidade acha que vale montar o passeio só para vir até aqui.'
              : worthLevel(place.rideWorth) === 3
                ? 'Bom para encaixar num roteiro ou desviar um pouco do caminho.'
                : 'Bom se você já estiver passando pela região.'}
          </p>
        </section>

        <div className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[1fr_auto_auto]">
          <Button onClick={() => addToTrip(place.id)} variant={inTrip ? 'soft' : 'primary'}>
            {inTrip ? <Check size={18} /> : <Plus size={18} />}
            {inTrip ? 'No passeio' : 'Adicionar ao passeio'}
          </Button>
          <Button variant="soft" onClick={() => toast(`Abrindo rota até ${place.city} no app de navegação (simulado)`, 'info')}>
            <Navigation size={18} />
            <span className="hidden sm:inline">Como chegar</span>
          </Button>
          <Button variant="ghost" className="col-span-2 sm:col-span-1" onClick={() => setSheet({ kind: 'review', id: place.id })}>
            <PenLine size={18} />
            Avaliar
          </Button>
        </div>

        <section>
          <p className="text-[16px] leading-relaxed text-chalk/90">{place.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {place.tags.map((t) => (
              <span key={t} className="rounded-md bg-panel2 px-2.5 py-1 text-[13px]">
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* infos rápidas */}
        <section className="grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-panel p-3.5">
            <div className="text-[12px] text-mute">Faixa de preço</div>
            <div className="mt-0.5 font-display text-[20px] font-semibold">
              <span className="text-sun">{priceSigns(place.price)}</span> {PRICE_LABEL[place.price]}
            </div>
            <div className="text-[13px] text-mute">{place.priceNote}</div>
          </div>
          <button type="button" onClick={() => setWeekOpen(!weekOpen)} className="rounded-2xl bg-panel p-3.5 text-left">
            <div className="flex items-center justify-between text-[12px] text-mute">
              Horário <ChevronDown size={14} className={cx('transition', weekOpen && 'rotate-180')} />
            </div>
            <div className={cx('mt-0.5 font-display text-[20px] font-semibold', place.openNow ? 'text-go' : 'text-warn')}>
              {always ? 'Sempre aberto' : place.openNow ? 'Aberto agora' : 'Fechado agora'}
            </div>
            <div className="text-[13px] text-mute">{always ? 'Acesso livre' : h ? `Hoje, ${hourStr(h[0])}–${hourStr(h[1])}` : 'Fechado hoje'}</div>
          </button>
          {weekOpen && (
            <div className="col-span-2 animate-fade rounded-2xl bg-panel p-3.5 text-[14px]">
              {WEEKDAYS.map((d, i) => {
                const x = place.hours[i]
                return (
                  <div key={d} className={cx('flex justify-between py-1', i === today && 'font-semibold text-chalk', i !== today && 'text-mute')}>
                    <span className="capitalize">{d}</span>
                    <span>{x ? (x[0] === 0 && x[1] === 24 ? '24 horas' : `${hourStr(x[0])} – ${hourStr(x[1])}`) : 'Fechado'}</span>
                  </div>
                )
              })}
              <p className="mt-2 text-[12px] text-mute/80">Horários fictícios.</p>
            </div>
          )}
        </section>

        {/* composição da nota */}
        <section>
          <h2 className="font-display text-[22px] font-semibold">Como a nota é formada</h2>
          <p className="mb-3 text-[13px] text-mute">Média ponderada das avaliações da comunidade.</p>
          {!place.reviewCount ? (
            <div className="rounded-[22px] border border-dashed border-edge p-4 text-[14px] text-mute">A composição aparece depois das primeiras avaliações.</div>
          ) : (
          <div className="space-y-3 rounded-[22px] bg-panel p-4">
            {CRITERIA.map((c) => (
              <div key={c.key}>
                <div className="mb-1 flex items-baseline justify-between text-[14px]">
                  <span>
                    {c.label} <span className="text-mute">· {c.w}%</span>
                  </span>
                  <b className="font-semibold">{fmt1(b[c.key])}</b>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-edge">
                  <div className="h-full rounded-full bg-sun" style={{ width: `${(b[c.key] / 5) * 100}%` }} />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-edge pt-3">
              <span className="text-[14px] text-mute">Nota geral</span>
              <span className="flex items-center gap-2">
                <TireRow value={place.rating} size={16} />
                <b className="font-display text-[22px]">{fmt1(place.rating)}</b>
              </span>
            </div>
          </div>
          )}
        </section>

        {/* para motociclistas */}
        <section>
          <h2 className="mb-3 font-display text-[22px] font-semibold">Para quem chega de moto</h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 rounded-[22px] bg-panel p-4">
            {indicators.map((it) => (
              <div key={it.label} className="flex items-start gap-2.5">
                <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl', it.ok ? 'bg-go/12 text-go' : 'bg-edge/60 text-mute')}>
                  <it.icon size={18} />
                </span>
                <div className="min-w-0">
                  <div className="text-[12px] leading-tight text-mute">{it.label}</div>
                  <div className="text-[14px] font-semibold">{it.value}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2.5 rounded-[22px] bg-panel p-4">
            <Waypoints size={18} className="mt-0.5 shrink-0 text-flare" />
            <div>
              <div className="text-[14px] font-semibold">Sobre a estrada</div>
              <p className="text-[14px] text-chalk/80">{place.road.note}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {place.road.curves && <Tag>Curvas</Tag>}
                {place.road.scenic && <Tag>Panorâmica</Tag>}
                {place.road.beginner && <Tag>Tranquila para iniciantes</Tag>}
                <Tag>{place.road.surface === 'asfalto' ? 'Asfalto' : place.road.surface === 'terra' ? 'Terra' : 'Asfalto e terra'}</Tag>
              </div>
            </div>
          </div>
        </section>

        {/* mapa */}
        <section>
          <h2 className="mb-3 font-display text-[22px] font-semibold">Localização</h2>
          <div className="overflow-hidden rounded-[22px] border border-edge">
            <MapView
              className="h-[220px]"
              places={[place]}
              selectedId={place.id}
              route={{ ids: [], points: [HOME, place] }}
              fitTo="points"
              fitPoints={[HOME, place]}
              fitKey={place.id}
              pad={{ top: 40, bottom: 20, left: 30, right: 30 }}
              interactive={false}
            />
            <div className="flex items-center justify-between gap-3 bg-panel px-4 py-3 text-[14px]">
              <span className="text-mute">
                Saindo de <b className="text-chalk">{HOME.label.split(' · ')[0]}</b> · {place.distanceKm} km · {duration(place.driveMin)}
              </span>
              <button className="font-semibold whitespace-nowrap text-flare" onClick={() => toast('Rota enviada para o app de navegação (simulado)', 'info')}>
                Como chegar
              </button>
            </div>
          </div>
        </section>

        {/* fotos da comunidade */}
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-[22px] font-semibold">Fotos da comunidade</h2>
            <span className="text-[13px] text-mute">{photos ? `${photos} sua${photos > 1 ? 's' : ''} + ` : ''}ilustrações demonstrativas</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {gallery.map((i) => (
              <div key={i} className={cx('overflow-hidden rounded-xl', i === 0 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square')}>
                <Cover place={place} variantSeed={i + (photos ? 0 : 1)} />
              </div>
            ))}
          </div>
        </section>

        {/* avaliações */}
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[22px] font-semibold">Avaliações</h2>
              <p className="text-[13px] text-mute">{place.reviewCount ? `${fmtInt(place.reviewCount)} no total · mostrando as mais recentes` : 'Ainda sem avaliações'}</p>
            </div>
            <button onClick={() => setSheet({ kind: 'review', id: place.id })} className="text-[14px] font-semibold whitespace-nowrap text-flare">
              Avaliar
            </button>
          </div>
          <div className="space-y-3">
            {place.reviews.map((r) => (
              <div key={r.id} className={cx('rounded-[22px] p-4', r.mine ? 'border border-flare/40 bg-flare/[0.06]' : 'bg-panel')}>
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-panel2 font-display text-[16px] font-semibold">
                    {r.author.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] font-semibold">{r.author}</div>
                    <div className="truncate text-[12px] text-mute">
                      {r.moto} · {relDate(r.date)}
                    </div>
                  </div>
                  <TireRow value={r.rating} size={13} />
                </div>
                <div className="mt-2.5 text-[13px] font-semibold" style={{ color: worthColor(r.worth) }}>
                  {WORTH_LABELS[r.worth]}
                </div>
                {r.text && <p className="mt-1 text-[14px] leading-relaxed text-chalk/85">{r.text}</p>}
                {r.photo && <img src={r.photo} alt="" className="mt-2.5 h-36 w-full rounded-xl object-cover" />}
                {r.tags.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {r.tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <DemoNote className="mt-3" />
        </section>
      </div>

      {/* barra fixa mobile */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t border-edge bg-ink/90 px-4 pt-3 backdrop-blur-xl lg:hidden">
        <div className="mb-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[13px]">
              <Clock size={13} className="text-mute" />
              <span className="text-mute">{place.distanceKm} km · {duration(place.driveMin)}</span>
            </div>
            <div className="truncate text-[14px] font-semibold" style={{ color: worthColor(place.rideWorth) }}>
              {WORTH_LABELS[worthLevel(place.rideWorth)]}
            </div>
          </div>
          <Button onClick={() => addToTrip(place.id)} variant={inTrip ? 'soft' : 'primary'} className="px-4">
            {inTrip ? <Check size={18} /> : <Plus size={18} />}
            {inTrip ? 'No passeio' : 'Ao passeio'}
          </Button>
        </div>
      </div>
    </article>
  )
}

function Tag({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-panel2 px-2 py-0.5 text-[12px] text-chalk/85">{children}</span>
}
