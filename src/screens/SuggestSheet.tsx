import { useEffect, useMemo, useState } from 'react'
import { Check, RefreshCw } from 'lucide-react'
import { CATEGORY_LABEL, HOME } from '../data/destinations'
import { MapView } from '../components/MapView'
import { WorthPill } from '../components/RideWorth'
import { TireRating } from '../components/Tire'
import { Button, CategoryIcon, Cover, Sheet } from '../components/ui'
import { cx, duration, WEEKDAYS } from '../lib/format'
import { useStore } from '../lib/store'
import { SUGGEST_DISTANCES, SUGGEST_WANTS, routeLegs, suggest } from '../lib/suggest'

export function SuggestSheet() {
  const { sheet, setSheet, places, visited, setTrip, setRoundTrip, setScreen, toast } = useStore()
  const open = sheet?.kind === 'suggest'
  const preset = sheet?.kind === 'suggest' ? sheet.preset : undefined
  const [dist, setDist] = useState('d200')
  const [wants, setWants] = useState<string[]>(['cafe', 'estrada'])
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (!open) return
    if (preset) {
      setDist(preset.find((p) => p.startsWith('d')) ?? 'd200')
      setWants(preset.filter((p) => !p.startsWith('d')))
    }
    setIdx(0)
  }, [open, preset])

  const range = SUGGEST_DISTANCES.find((d) => d.id === dist)!.range
  const results = useMemo(() => (open ? suggest(places, range, wants, visited) : []), [open, places, range, wants, visited])
  const r = results[idx % Math.max(1, results.length)]
  useEffect(() => setIdx(0), [dist, wants])

  const day = WEEKDAYS[new Date().getDay()]
  const title = day === 'sábado' || day === 'domingo' ? `Seu passeio de ${day}` : `Seu passeio de ${day}-feira`.replace('-feira-feira', '-feira')

  const use = () => {
    if (!r) return
    setTrip(r.stops.map((s) => s.id))
    setRoundTrip(true)
    setSheet(null)
    setScreen('passeios')
    toast('Passeio pronto. Ajuste as paradas se quiser.')
  }

  return (
    <Sheet open={open} onClose={() => setSheet(null)} title="Sugerir passeio" tall footer={r ? <div className="flex gap-2"><Button variant="soft" onClick={() => setIdx(idx + 1)} disabled={results.length < 2}><RefreshCw size={18} />Outra opção</Button><Button className="flex-1" onClick={use}><Check size={18} />Usar passeio</Button></div> : undefined}>
      <div className="space-y-5 pt-1">
        <section>
          <h3 className="mb-2 text-[13px] font-semibold text-mute">Quanto quero rodar (ida e volta)</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SUGGEST_DISTANCES.map((d) => (
              <button
                key={d.id}
                aria-pressed={dist === d.id}
                onClick={() => setDist(d.id)}
                className={cx('h-11 rounded-2xl border text-[14px] font-semibold', dist === d.id ? 'border-flare bg-flare text-ink' : 'border-edge bg-panel2')}
              >
                {d.label}
              </button>
            ))}
          </div>
        </section>
        <section>
          <h3 className="mb-2 text-[13px] font-semibold text-mute">Hoje eu…</h3>
          <div className="flex flex-wrap gap-2">
            {SUGGEST_WANTS.map((w) => {
              const on = wants.includes(w.id)
              return (
                <button
                  key={w.id}
                  aria-pressed={on}
                  onClick={() => setWants(on ? wants.filter((x) => x !== w.id) : [...wants, w.id])}
                  className={cx('h-10 rounded-full border px-4 text-[14px] font-medium', on ? 'border-flare bg-flare text-ink' : 'border-edge bg-panel2')}
                >
                  {w.label}
                </button>
              )
            })}
          </div>
        </section>

        {r ? (
          <section key={r.stops.map((s) => s.id).join()} className="animate-rise overflow-hidden rounded-[24px] border border-edge bg-ink">
            <div className="h-[200px]">
              <MapView
                className="h-full"
                places={r.stops}
                route={{ ids: r.stops.map((s) => s.id), points: [HOME, ...r.stops, HOME] }}
                fitTo="points"
                fitPoints={[HOME, ...r.stops]}
                fitKey={r.stops.map((s) => s.id).join()}
                pad={{ top: 24, bottom: 24, left: 24, right: 24 }}
                interactive={false}
              />
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[12px] font-semibold text-go">
                    Sugestão {(idx % results.length) + 1} de {results.length}
                  </div>
                  <h3 className="font-display text-[28px] leading-tight font-semibold">{title}</h3>
                </div>
                <div className="text-right">
                  <div className="font-display text-[30px] leading-none font-semibold">{r.km} km</div>
                  <div className="text-[12px] text-mute">{duration(r.min)} pilotando</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-md bg-flare/15 px-2 py-1 text-[13px] font-semibold text-flare">
                  {r.stops.length} {r.stops.length === 1 ? 'destino' : 'destinos'}
                </span>
                {r.highlights.map((h) => (
                  <span key={h} className="rounded-md bg-panel2 px-2 py-1 text-[13px]">
                    {h}
                  </span>
                ))}
              </div>
              <ol className="space-y-2">
                {r.stops.map((s, i) => {
                  const leg = routeLegs(r.stops, true).legs[i]
                  return (
                    <li key={s.id} className="flex items-center gap-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-flare font-display text-[15px] font-bold text-ink">{i + 1}</span>
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                        <Cover place={s} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[15px] font-semibold">{s.name}</div>
                        <div className="flex items-center gap-1 text-[12px] text-mute">
                          <CategoryIcon category={s.category} size={12} className="text-flare" />
                          {CATEGORY_LABEL[s.category]} · +{leg.km} km
                        </div>
                        <TireRating value={s.rating} count={s.reviewCount} size={10} compact className="mt-0.5" />
                      </div>
                      <span className="hidden sm:block"><WorthPill value={s.rideWorth} short /></span>
                    </li>
                  )
                })}
              </ol>
              <p className="text-[12px] text-mute">Rota ilustrativa e distâncias simuladas.</p>
            </div>
          </section>
        ) : (
          <div className="rounded-[24px] border border-dashed border-edge p-6 text-center">
            <p className="font-display text-[22px] font-semibold">Nenhuma combinação encaixou</p>
            <p className="mt-1 text-[14px] text-mute">Tente outra faixa de distância ou tire alguma preferência.</p>
          </div>
        )}
      </div>
    </Sheet>
  )
}
