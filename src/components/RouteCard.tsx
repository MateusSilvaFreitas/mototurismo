import { useMemo } from 'react'
import { Clock, MapPin, Route as RouteIcon } from 'lucide-react'
import type { CuratedRoute } from '../data/routes'
import type { Place } from '../data/types'
import { cx, duration } from '../lib/format'
import { useStore } from '../lib/store'
import { routeLegs } from '../lib/suggest'
import { Scene } from './Scene'
import { Button, Cover } from './ui'

export function useRouteStats(route: CuratedRoute) {
  const { byId } = useStore()
  return useMemo(() => {
    const stops = route.stops.map((id) => byId.get(id)).filter(Boolean) as Place[]
    const { km, min } = routeLegs(stops, true)
    return { stops, km, min }
  }, [route, byId])
}

export function RouteCard({ route, className }: { route: CuratedRoute; className?: string }) {
  const { setTrip, setRoundTrip, setScreen, openDetail, toast, screen } = useStore()
  const { stops, km, min } = useRouteStats(route)

  const use = () => {
    setTrip(route.stops)
    setRoundTrip(true)
    if (screen !== 'passeios') setScreen('passeios')
    toast(`Rota "${route.name}" carregada no seu passeio`)
    document.querySelector('main > div')?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <article className={cx('flex flex-col overflow-hidden rounded-[24px] bg-panel ring-1 ring-white/5', className)}>
      <div className="relative h-[150px]">
        <Scene variant={route.scene[0]} palette={route.scene[1]} seed={route.id.length * 97} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/30 to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-ink/70 px-2.5 py-1 text-[12px] font-semibold backdrop-blur-md">{route.duration}</span>
          <span
            className={cx(
              'rounded-full px-2.5 py-1 text-[12px] font-semibold backdrop-blur-md',
              route.level === 'Experiente' ? 'bg-warn/85 text-ink' : route.level === 'Intermediário' ? 'bg-sun/90 text-ink' : 'bg-go/90 text-ink',
            )}
          >
            {route.level}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-4 pb-2">
          <h3 className="font-display text-[24px] leading-[1.05] font-semibold text-balance">{route.name}</h3>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-4 pt-1 pb-4">
        <p className="text-[14px] text-chalk/80">{route.tagline}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-mute">
          <span className="inline-flex items-center gap-1">
            <RouteIcon size={14} className="text-flare" />
            <b className="text-chalk">{km} km</b> ida e volta
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={14} className="text-flare" />
            {duration(min)} pilotando
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin size={14} className="text-flare" />
            {stops.length} paradas
          </span>
        </div>
        <ol className="space-y-1.5">
          {stops.map((p, i) => (
            <li key={p.id}>
              <button onClick={() => openDetail(p.id)} className="flex w-full items-center gap-2.5 text-left">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-flare/15 font-display text-[13px] font-bold text-flare">{i + 1}</span>
                <span className="h-8 w-8 shrink-0 overflow-hidden rounded-lg">
                  <Cover place={p} />
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px]">
                  {p.name} <span className="text-mute">· {p.city.split(' → ')[0]}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-auto flex flex-wrap gap-1.5">
          {route.tags.map((t) => (
            <span key={t} className="rounded-md bg-panel2 px-2 py-0.5 text-[12px] text-chalk/85">
              {t}
            </span>
          ))}
        </div>
        <Button onClick={use} className="w-full">
          Pilotar esta rota
        </Button>
      </div>
    </article>
  )
}
