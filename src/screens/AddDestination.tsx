import { useState, type ReactNode } from 'react'
import { ImagePlus, MapPin, X } from 'lucide-react'
import { CATEGORIES, CATEGORY_LABEL, CITIES } from '../data/destinations'
import type { Category, Destination, SceneVariant } from '../data/types'
import { MapView } from '../components/MapView'
import { Button, CategoryIcon, Sheet } from '../components/ui'
import { cx, PRICE_LABEL, priceSigns } from '../lib/format'
import type { LL } from '../lib/geo'
import { shrinkImage } from '../lib/image'
import { useStore } from '../lib/store'

const SCENE: Record<Category, SceneVariant> = {
  cafe: 'cafe',
  padaria: 'bakery',
  restaurante: 'restaurant',
  mirante: 'overlook',
  turistico: 'timber',
  cachoeira: 'waterfall',
  estrada: 'road',
  outros: 'village',
}

const TAG_OPTS = ['Estacionamento para motos', 'Estrada panorâmica', 'Curvas', 'Bom para garupa', 'Área externa', 'Banheiro', 'Café especial', 'Comida caseira', 'Vista', 'Estrada de terra']

function nearestCity(p: LL) {
  let best = CITIES[0]
  let bd = Infinity
  for (const c of CITIES) {
    const d = (c.lat - p.lat) ** 2 + (c.lng - p.lng) ** 2
    if (d < bd) {
      bd = d
      best = c
    }
  }
  return best.name
}

export function AddDestination() {
  const { sheet, setSheet, addDestination, openDetail, toast, userDestinations } = useStore()
  const open = sheet?.kind === 'add'
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category | null>(null)
  const [point, setPoint] = useState<LL | null>(null)
  const [desc, setDesc] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [price, setPrice] = useState<1 | 2 | 3>(1)
  const [tried, setTried] = useState(false)

  const reset = () => {
    setName('')
    setCategory(null)
    setPoint(null)
    setDesc('')
    setPhotos([])
    setTags([])
    setPrice(1)
    setTried(false)
  }
  const close = () => {
    setSheet(null)
    reset()
  }

  const valid = name.trim().length >= 3 && category && point
  const submit = () => {
    setTried(true)
    if (!valid || !category || !point) return
    const city = nearestCity(point)
    const id = `user-${Date.now()}`
    const dest: Destination = {
      id,
      name: name.trim(),
      category,
      city,
      address: `Localização marcada no mapa · ${city}`,
      lat: point.lat,
      lng: point.lng,
      breakdown: { experiencia: 0, qualidade: 0, estrutura: 0, seguranca: 0, custo: 0 },
      reviewCount: 0,
      rideWorth: 0,
      worthVotes: 0,
      price,
      priceNote: PRICE_LABEL[price],
      description: desc.trim() || 'Destino cadastrado pela comunidade. Ajude com a primeira avaliação.',
      tags: tags.length ? tags : ['Novo'],
      amenities: {
        motoParking: tags.includes('Estacionamento para motos'),
        bathroom: tags.includes('Banheiro'),
        pillion: tags.includes('Bom para garupa'),
        outdoor: tags.includes('Área externa'),
        rest: false,
      },
      road: {
        surface: tags.includes('Estrada de terra') ? 'terra' : 'asfalto',
        quality: 3,
        scenic: tags.includes('Estrada panorâmica') || tags.includes('Vista'),
        curves: tags.includes('Curvas'),
        beginner: !tags.includes('Estrada de terra') && !tags.includes('Curvas'),
        note: 'Informações da estrada ainda não avaliadas pela comunidade.',
      },
      hours: Array(7).fill([8, 18]),
      scenic: tags.includes('Vista') || tags.includes('Estrada panorâmica'),
      isNew: true,
      userCreated: true,
      scene: { variant: SCENE[category], palette: userDestinations.length % 5, seed: Date.now() % 9973 },
      photos,
    }
    addDestination(dest)
    close()
    toast(userDestinations.length ? 'Destino cadastrado. Obrigado!' : 'Destino cadastrado · conquista "Descobridor" desbloqueada')
    setTimeout(() => openDetail(id), 60)
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Novo destino"
      tall
      footer={
        <Button className="w-full" onClick={submit}>
          Cadastrar destino
        </Button>
      }
    >
      <div className="space-y-6 pt-1">
        <p className="text-[14px] text-mute">Conhece um lugar que vale a pilotagem e ainda não está aqui? Leva um minuto.</p>

        <Field label="Nome do lugar" error={tried && name.trim().length < 3 ? 'Dê um nome com pelo menos 3 letras' : ''}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex.: Café do Alto da Serra"
            className="h-12 w-full rounded-2xl border border-edge bg-panel2 px-3.5 text-[16px] outline-none placeholder:text-mute focus:border-flare"
          />
        </Field>

        <Field label="Categoria" error={tried && !category ? 'Escolha uma categoria' : ''}>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={cx('flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 text-[12px] leading-tight font-medium transition-colors', category === c ? 'border-flare bg-flare/15' : 'border-edge bg-panel2')}
              >
                <CategoryIcon category={c} size={20} className={category === c ? 'text-flare' : 'text-mute'} />
                <span className="text-center">{CATEGORY_LABEL[c].replace('Estrada panorâmica', 'Estrada').replace('Ponto turístico', 'Turístico').replace('Outro destino', 'Outro')}</span>
              </button>
            ))}
          </div>
        </Field>

        <Field label="Localização" error={tried && !point ? 'Toque no mapa para marcar o local' : ''}>
          <select
            onChange={(e) => {
              const c = CITIES.find((x) => x.name === e.target.value)
              if (c) setPoint({ lat: c.lat, lng: c.lng })
            }}
            defaultValue=""
            className="mb-2 h-12 w-full rounded-2xl border border-edge bg-panel2 px-3 text-[16px] outline-none"
            aria-label="Cidade"
          >
            <option value="" disabled>
              Escolha a cidade mais próxima…
            </option>
            {CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
          <div className="overflow-hidden rounded-2xl border border-edge">
            <MapView
              className="h-[210px]"
              onPick={setPoint}
              pickPoint={point}
              fitTo={point ? 'points' : 'home'}
              fitPoints={point ? [point] : undefined}
              fitKey={point ? `${point.lat.toFixed(2)},${point.lng.toFixed(2)}` : 'home'}
              controls
            />
            <div className="flex items-center gap-2 bg-panel2 px-3.5 py-2.5 text-[13px] text-mute">
              <MapPin size={14} className="text-flare" />
              {point ? `Marcado perto de ${nearestCity(point)} · toque para ajustar` : 'Toque no mapa para marcar o ponto exato'}
            </div>
          </div>
        </Field>

        <Field label="Descrição">
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
            placeholder="O que faz esse lugar valer a viagem?"
            className="w-full resize-none rounded-2xl border border-edge bg-panel2 p-3.5 text-[16px] outline-none placeholder:text-mute focus:border-flare"
          />
        </Field>

        <Field label="Fotos">
          <div className="flex gap-2 overflow-x-auto">
            {photos.map((p, i) => (
              <div key={i} className="relative h-24 w-24 shrink-0">
                <img src={p} alt="" className="h-full w-full rounded-xl object-cover" />
                <button onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label="Remover foto" className="absolute top-1 right-1 grid h-7 w-7 place-items-center rounded-full bg-ink/80">
                  <X size={14} />
                </button>
              </div>
            ))}
            {photos.length < 4 && (
              <label className="grid h-24 w-24 shrink-0 cursor-pointer place-items-center rounded-xl border border-dashed border-edge text-mute hover:text-chalk">
                <ImagePlus size={22} />
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={async (e) => {
                    const files = [...(e.target.files ?? [])].slice(0, 4 - photos.length)
                    const out = await Promise.all(files.map((f) => shrinkImage(f, 720).catch(() => '')))
                    setPhotos((p) => [...p, ...out.filter(Boolean)])
                  }}
                />
              </label>
            )}
          </div>
        </Field>

        <Field label="Tags">
          <div className="flex flex-wrap gap-2">
            {TAG_OPTS.map((t) => {
              const on = tags.includes(t)
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
                  className={cx('h-9 rounded-full border px-3.5 text-[13px] font-medium', on ? 'border-flare bg-flare text-ink' : 'border-edge bg-panel2')}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </Field>

        <Field label="Preço estimado">
          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 3] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={price === p}
                onClick={() => setPrice(p)}
                className={cx('rounded-2xl border px-3 py-2.5 text-left', price === p ? 'border-flare bg-flare/15' : 'border-edge bg-panel2')}
              >
                <div className="font-display text-[18px] font-semibold text-sun">{priceSigns(p)}</div>
                <div className="text-[13px]">{PRICE_LABEL[p]}</div>
              </button>
            ))}
          </div>
        </Field>
      </div>
    </Sheet>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[13px] font-semibold text-mute">{label}</span>
        {error && <span className="text-[12px] text-warn">{error}</span>}
      </div>
      {children}
    </div>
  )
}
