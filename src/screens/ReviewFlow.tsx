import { useEffect, useState } from 'react'
import { Camera, Check, ChevronLeft, Timer, X } from 'lucide-react'
import { WORTH_COLORS, WorthBars } from '../components/RideWorth'
import { Tire, TireRating } from '../components/Tire'
import { Button, Cover, Sheet } from '../components/ui'
import { cx, TIRE_LABELS, WORTH_LABELS } from '../lib/format'
import { shrinkImage } from '../lib/image'
import { useStore } from '../lib/store'

const QUICK_TAGS = [
  'Café excelente',
  'Comida boa',
  'Preço justo',
  'Muito caro',
  'Estrada bonita',
  'Estrada ruim',
  'Seguro',
  'Estacionamento tranquilo',
  'Bom para garupa',
  'Banheiro bom',
  'Vale a viagem',
]

const STEPS = ['Nota', 'Vale a pilotagem?', 'Destaques', 'Comentário']

export function ReviewFlow() {
  const { sheet, setSheet, byId, addReview, toast } = useStore()
  const id = sheet?.kind === 'review' ? sheet.id : null
  const place = id ? byId.get(id) : undefined
  const [step, setStep] = useState(0)
  const [rating, setRating] = useState(0)
  const [worth, setWorth] = useState(0)
  const [tags, setTags] = useState<string[]>([])
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [done, setDone] = useState(false)
  const [secs, setSecs] = useState(0)

  useEffect(() => {
    if (!id) return
    setStep(0)
    setRating(0)
    setWorth(0)
    setTags([])
    setText('')
    setPhoto(undefined)
    setDone(false)
    setSecs(0)
    const t = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [id])

  if (!place) return null
  const close = () => setSheet(null)

  const publish = () => {
    addReview(place.id, { rating, worth, tags, text: text.trim(), photo })
    setDone(true)
  }

  const next = (delay = 0) => setTimeout(() => setStep((s) => Math.min(3, s + 1)), delay)
  const updated = byId.get(place.id)!

  return (
    <Sheet open={!!place} onClose={close}>
      {done ? (
        <div className="py-6 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-go text-ink">
            <Check size={32} strokeWidth={3} />
          </div>
          <h2 className="mt-4 font-display text-[30px] leading-tight font-semibold">Valeu, piloto!</h2>
          <p className="mt-1 text-[15px] text-mute">Sua avaliação levou {secs} segundos e já conta para a comunidade.</p>
          <div className="mx-auto mt-5 max-w-sm rounded-2xl bg-panel2 p-4 text-left">
            <div className="text-[13px] text-mute">{place.name} agora tem</div>
            <TireRating value={updated.rating} count={updated.reviewCount} size={16} className="mt-1" />
          </div>
          <Button
            className="mt-6 w-full"
            onClick={() => {
              close()
              toast('Avaliação publicada')
            }}
          >
            Fechar
          </Button>
        </div>
      ) : (
        <div className="pt-2">
          {/* topo */}
          <div className="flex items-center gap-3">
            {step > 0 ? (
              <button onClick={() => setStep(step - 1)} aria-label="Voltar" className="grid h-10 w-10 place-items-center rounded-full bg-panel2">
                <ChevronLeft size={20} />
              </button>
            ) : (
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                <Cover place={place} />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold">{place.name}</div>
              <div className="text-[12px] text-mute">
                Passo {step + 1}/4{step >= 2 && ' · opcional'}
              </div>
            </div>
            <span className={cx('flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold', secs <= 30 ? 'bg-go/15 text-go' : 'bg-panel2 text-mute')}>
              <Timer size={13} />
              {secs}s · meta 30s
            </span>
            <button onClick={close} aria-label="Fechar" className="grid h-10 w-10 place-items-center rounded-full bg-panel2 text-mute">
              <X size={18} />
            </button>
          </div>
          <div className="mt-3 flex gap-1.5">
            {STEPS.map((s, i) => (
              <div key={s} className={cx('h-1 flex-1 rounded-full', i <= step ? 'bg-flare' : 'bg-edge')} />
            ))}
          </div>

          {step === 0 && (
            <div className="py-6 text-center">
              <h2 className="font-display text-[30px] font-semibold">Como foi o lugar?</h2>
              <p className="text-[14px] text-mute">Toque nos pneus</p>
              <div className="mt-6 flex justify-center gap-2 sm:gap-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} pneu${n > 1 ? 's' : ''}`}
                    onClick={() => {
                      setRating(n)
                      next(380)
                    }}
                    className={cx('rounded-full p-1 transition-transform active:scale-90', n <= rating && 'scale-105')}
                  >
                    <Tire size={52} fill={n <= rating ? 1 : 0} />
                  </button>
                ))}
              </div>
              <p className={cx('mt-5 h-6 font-display text-[20px] font-semibold', rating ? 'text-sun' : 'text-transparent')}>{TIRE_LABELS[rating] || '.'}</p>
            </div>
          )}

          {step === 1 && (
            <div className="py-5">
              <h2 className="text-center font-display text-[30px] font-semibold">Vale a pilotagem?</h2>
              <p className="mb-4 text-center text-[14px] text-mute">Quanto você rodaria só para vir até aqui?</p>
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setWorth(n)
                      next(320)
                    }}
                    className={cx(
                      'flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors',
                      worth === n ? 'bg-panel2' : 'border-edge hover:bg-panel2',
                    )}
                    style={worth === n ? { borderColor: WORTH_COLORS[n] } : undefined}
                  >
                    <WorthBars value={n} size={18} />
                    <span className="flex-1 text-[15px] font-semibold">{WORTH_LABELS[n].replace('exclusiva', '')}</span>
                    <span className="text-[12px] text-mute">{['', 'nem passo', '< 5 km', '~15 km', '50–150 km', '150 km +'][n]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="py-5">
              <h2 className="text-center font-display text-[30px] font-semibold">O que se destacou?</h2>
              <p className="mb-4 text-center text-[14px] text-mute">Toque em quantas quiser</p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_TAGS.map((t) => {
                  const on = tags.includes(t)
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
                      className={cx('h-10 rounded-full border px-4 text-[14px] font-medium transition-colors', on ? 'border-flare bg-flare text-ink' : 'border-edge bg-panel2')}
                    >
                      {t}
                    </button>
                  )
                })}
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="ghost" className="flex-1" onClick={() => setStep(3)}>
                  {tags.length ? 'Continuar' : 'Pular'}
                </Button>
                <Button className="flex-1" onClick={publish}>
                  Publicar agora
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 py-5">
              <h2 className="text-center font-display text-[30px] font-semibold">Quer contar mais?</h2>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={3}
                maxLength={400}
                placeholder="Dica de estacionamento, o que pedir, como estava a estrada…"
                className="w-full resize-none rounded-2xl border border-edge bg-panel2 p-3.5 text-[16px] outline-none placeholder:text-mute focus:border-flare"
              />
              {photo ? (
                <div className="relative">
                  <img src={photo} alt="Foto escolhida" className="h-40 w-full rounded-2xl object-cover" />
                  <button onClick={() => setPhoto(undefined)} aria-label="Remover foto" className="absolute top-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-ink/80">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label className="flex h-14 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-edge text-[15px] font-semibold text-mute hover:text-chalk">
                  <Camera size={18} />
                  Adicionar uma foto
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0]
                      if (f) setPhoto(await shrinkImage(f, 900).catch(() => undefined))
                    }}
                  />
                </label>
              )}
              <Button className="w-full" onClick={publish}>
                Publicar avaliação
              </Button>
            </div>
          )}
        </div>
      )}
    </Sheet>
  )
}
