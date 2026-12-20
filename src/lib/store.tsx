import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { DESTINATIONS } from '../data/destinations'
import { sampleReviews } from '../data/reviews'
import type { Destination, Place, Review } from '../data/types'
import { kmFromHome, minutesFor } from './geo'
import { DEFAULT_FILTERS, type Filters } from './ranking'

export type Screen = 'explorar' | 'descobrir' | 'passeios' | 'favoritos' | 'perfil'

export interface SavedTrip {
  id: string
  name: string
  stops: string[]
  km: number
  createdAt: string
}

interface Persisted {
  favorites: string[]
  trip: string[]
  roundTrip: boolean
  savedTrips: SavedTrip[]
  userReviews: (Review & { destId: string })[]
  userDestinations: Destination[]
  visited: string[]
  filters: Filters
}

const KEY = 'mototurismo:v1'

const INITIAL: Persisted = {
  favorites: ['cafe-da-serra', 'vale-araucarias', 'serra-gelada', 'garage-470', 'veu-do-cedro', 'curvas-itapocu', 'linha-torta', 'cafe-neblina'],
  trip: ['cafe-da-serra', 'rota-enxaimel', 'linha-torta'],
  roundTrip: true,
  savedTrips: [
    { id: 't1', name: 'Domingo no Vale Europeu', stops: ['estrada-testo-alto', 'cafe-da-serra', 'veu-do-cedro'], km: 128, createdAt: '2026-10-19T09:00:00' },
    { id: 't2', name: 'Serra catarinense — 2 dias', stops: ['recanto-da-truta', 'vale-araucarias', 'cafe-neblina', 'serra-gelada'], km: 486, createdAt: '2026-09-06T08:00:00' },
  ],
  userReviews: [],
  userDestinations: [],
  visited: ['padaria-vo-arno', 'garage-470', 'estrada-testo-alto', 'cafe-da-serra', 'rota-enxaimel', 'kaffeehaus-timbo', 'linha-torta', 'parada-do-tropeiro', 'curvas-itapocu', 'costao-gaivotas', 'recanto-da-truta', 'vale-araucarias', 'padaria-estacao-gaspar', 'mare-alta', 'gruta-aguas-claras', 'cafe-santuario', 'veu-do-cedro', 'morro-azul'],
  filters: DEFAULT_FILTERS,
}

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return INITIAL
    const p = JSON.parse(raw)
    return { ...INITIAL, ...p, filters: { ...DEFAULT_FILTERS, ...(p.filters || {}) } }
  } catch {
    return INITIAL
  }
}

function isOpen(d: Destination, now = new Date()) {
  const h = d.hours[now.getDay()]
  if (!h) return false
  const t = now.getHours() + now.getMinutes() / 60
  return t >= h[0] && t < h[1]
}

// Peso do "baseline" de cada destino: nota calculada pela composição oficial
export function baseRating(d: Destination) {
  const b = d.breakdown
  return b.experiencia * 0.3 + b.qualidade * 0.25 + b.estrutura * 0.15 + b.seguranca * 0.15 + b.custo * 0.15
}

function toPlace(d: Destination, mine: (Review & { destId: string })[]): Place {
  const base = d.reviewCount ? baseRating(d) : 0
  const own = mine.filter((r) => r.destId === d.id)
  const n = d.reviewCount + own.length
  const rating = n ? (base * d.reviewCount + own.reduce((s, r) => s + r.rating, 0)) / n : 0
  const wv = d.worthVotes + own.length
  const rideWorth = wv ? (d.rideWorth * d.worthVotes + own.reduce((s, r) => s + r.worth, 0)) / wv : 0
  const km = kmFromHome(d)
  const ownReviews: Review[] = own.map(({ destId, ...r }) => r).reverse()
  return {
    ...d,
    rating,
    reviewCount: n,
    rideWorth,
    worthVotes: wv,
    distanceKm: km,
    driveMin: minutesFor(km) + (d.road.surface !== 'asfalto' ? 12 : 0),
    reviews: [...ownReviews, ...sampleReviews(d, base || 4)],
    openNow: isOpen(d),
  }
}

type Sheet =
  | { kind: 'filters' }
  | { kind: 'review'; id: string }
  | { kind: 'add' }
  | { kind: 'suggest'; preset?: string[] }
  | null

interface Toast {
  id: number
  text: string
  tone?: 'ok' | 'info'
}

function useStoreValue() {
  const [data, setData] = useState<Persisted>(load)
  const [screen, setScreen] = useState<Screen>('explorar')
  const [detailId, setDetailId] = useState<string | null>(null)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const toastId = useRef(0)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
  }, [data])

  const toast = useCallback((text: string, tone: Toast['tone'] = 'ok') => {
    const id = ++toastId.current
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800)
  }, [])

  const places = useMemo(
    () => [...DESTINATIONS, ...data.userDestinations].map((d) => toPlace(d, data.userReviews)),
    [data.userDestinations, data.userReviews],
  )
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places])

  const patch = (p: Partial<Persisted>) => setData((d) => ({ ...d, ...p }))

  const actions = {
    setFilters: (f: Partial<Filters>) => setData((d) => ({ ...d, filters: { ...d.filters, ...f } })),
    resetFilters: () =>
      setData((d) => ({ ...d, filters: { ...DEFAULT_FILTERS, range: d.filters.range, preset: d.filters.preset, query: d.filters.query } })),
    toggleFavorite: (id: string) => {
      const on = data.favorites.includes(id)
      patch({ favorites: on ? data.favorites.filter((x) => x !== id) : [id, ...data.favorites] })
      toast(on ? 'Removido dos favoritos' : 'Salvo nos favoritos', on ? 'info' : 'ok')
    },
    addToTrip: (id: string) => {
      if (data.trip.includes(id)) {
        toast('Esse destino já está no passeio', 'info')
        return
      }
      patch({ trip: [...data.trip, id] })
      toast(`Adicionado ao passeio · ${data.trip.length + 1} parada${data.trip.length ? 's' : ''}`)
    },
    removeFromTrip: (id: string) => patch({ trip: data.trip.filter((x) => x !== id) }),
    moveStop: (from: number, to: number) => {
      if (to < 0 || to >= data.trip.length) return
      const t = [...data.trip]
      const [x] = t.splice(from, 1)
      t.splice(to, 0, x)
      patch({ trip: t })
    },
    setTrip: (ids: string[]) => patch({ trip: ids }),
    setRoundTrip: (v: boolean) => patch({ roundTrip: v }),
    saveTrip: (name: string, km: number) => {
      const t: SavedTrip = { id: `t${Date.now()}`, name, stops: data.trip, km, createdAt: new Date().toISOString() }
      patch({ savedTrips: [t, ...data.savedTrips] })
      toast('Passeio salvo')
    },
    deleteSavedTrip: (id: string) => patch({ savedTrips: data.savedTrips.filter((t) => t.id !== id) }),
    addReview: (destId: string, r: Omit<Review, 'id' | 'author' | 'moto' | 'date'>) => {
      const review = {
        ...r,
        id: `u${Date.now()}`,
        destId,
        author: 'Você',
        moto: 'Triumph Tiger 900 GT',
        date: new Date().toISOString(),
        mine: true,
      }
      setData((d) => ({
        ...d,
        userReviews: [...d.userReviews, review],
        visited: d.visited.includes(destId) ? d.visited : [...d.visited, destId],
      }))
    },
    addDestination: (dest: Destination) => {
      setData((d) => ({ ...d, userDestinations: [...d.userDestinations, dest] }))
    },
    resetDemo: () => {
      setData(INITIAL)
      toast('Dados demonstrativos restaurados', 'info')
    },
  }

  return {
    ...data,
    places,
    byId,
    screen,
    setScreen,
    detailId,
    openDetail: setDetailId,
    sheet,
    setSheet,
    toasts,
    toast,
    ...actions,
  }
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const v = useStoreValue()
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('StoreProvider ausente')
  return v
}
