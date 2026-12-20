import type { Category, Place } from '../data/types'

export type SortKey = 'relevancia' | 'nota' | 'distancia' | 'pilotagem' | 'avaliacoes'

export interface Filters {
  range: [number, number]
  preset: string
  query: string
  categories: Category[]
  experience: string[]
  structure: string[]
  road: string[]
  price: number[]
  others: string[]
  sort: SortKey
}

export const MAX_KM = 350

export const RANGE_PRESETS: { id: string; label: string; hint: string; range: [number, number] }[] = [
  { id: 'all', label: 'Qualquer distância', hint: 'Tudo', range: [0, MAX_KM] },
  { id: '25', label: 'Até 25 km', hint: 'Volta rápida', range: [0, 25] },
  { id: '50', label: '25–50 km', hint: 'Pertinho', range: [25, 50] },
  { id: '100', label: '50–100 km', hint: 'Meio dia', range: [50, 100] },
  { id: '150', label: '100–150 km', hint: 'Passeio', range: [100, 150] },
  { id: '200', label: '150–200 km', hint: 'Dia inteiro', range: [150, 200] },
  { id: '300', label: '200–300 km', hint: 'Viagem', range: [200, 300] },
]

export const DEFAULT_FILTERS: Filters = {
  range: [0, MAX_KM],
  preset: 'all',
  query: '',
  categories: [],
  experience: [],
  structure: [],
  road: [],
  price: [],
  others: [],
  sort: 'relevancia',
}

export const EXPERIENCE_OPTS = [
  { id: 'imperdivel', label: 'Destinos imperdíveis' },
  { id: 'viagem', label: 'Vale a viagem' },
  { id: 'passeio', label: 'Vale o passeio' },
  { id: 'desvio', label: 'Pequenos desvios' },
  { id: 'escondido', label: 'Destinos escondidos' },
]
export const STRUCTURE_OPTS = [
  { id: 'motoParking', label: 'Estacionamento para motos' },
  { id: 'bathroom', label: 'Banheiro' },
  { id: 'pillion', label: 'Boa estrutura para garupa' },
  { id: 'outdoor', label: 'Área externa' },
  { id: 'rest', label: 'Local para descanso' },
]
export const ROAD_OPTS = [
  { id: 'asfalto', label: 'Asfalto' },
  { id: 'terra', label: 'Terra' },
  { id: 'panoramica', label: 'Estrada panorâmica' },
  { id: 'curvas', label: 'Curvas' },
  { id: 'iniciante', label: 'Tranquila para iniciantes' },
]
export const OTHER_OPTS = [
  { id: 'aberto', label: 'Aberto agora' },
  { id: 'garupa', label: 'Bom para ir com garupa' },
  { id: 'solo', label: 'Bom para passeio solo' },
  { id: 'paisagem', label: 'Boas paisagens' },
]

/** distância que cada nível de "Vale a pilotagem" justifica (km) */
const JUSTIFIED_KM = [0, 6, 18, 45, 140, 320]
export function justifiedKm(worth: number) {
  const lo = Math.floor(worth)
  const hi = Math.min(5, lo + 1)
  const t = worth - lo
  return JUSTIFIED_KM[lo] + (JUSTIFIED_KM[hi] - JUSTIFIED_KM[lo]) * t
}

export function activeFilterCount(f: Filters) {
  return f.categories.length + f.experience.length + f.structure.length + f.road.length + f.price.length + f.others.length
}

function matchExperience(p: Place, id: string) {
  switch (id) {
    case 'imperdivel':
      return p.rating >= 4.5 && p.rideWorth >= 4.3
    case 'viagem':
      return p.rideWorth >= 4.2
    case 'passeio':
      return p.rideWorth >= 3.5 && p.rideWorth < 4.2
    case 'desvio':
      return p.rideWorth >= 2.5 && p.rideWorth < 3.5
    case 'escondido':
      return !!p.hidden || p.reviewCount < 25
  }
  return true
}

function matchRoad(p: Place, id: string) {
  switch (id) {
    case 'asfalto':
      return p.road.surface === 'asfalto'
    case 'terra':
      return p.road.surface !== 'asfalto'
    case 'panoramica':
      return p.road.scenic
    case 'curvas':
      return p.road.curves
    case 'iniciante':
      return p.road.beginner
  }
  return true
}

function matchOther(p: Place, id: string) {
  switch (id) {
    case 'aberto':
      return p.openNow
    case 'garupa':
      return p.amenities.pillion
    case 'solo':
      return p.road.curves || p.road.scenic
    case 'paisagem':
      return p.scenic
  }
  return true
}

export function matchesQuery(p: Place, q: string) {
  if (!q.trim()) return true
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const hay = norm([p.name, p.city, p.category, ...p.tags].join(' '))
  return norm(q)
    .split(/\s+/)
    .every((t) => hay.includes(t))
}

/** Filtros que NÃO dependem de distância */
export function passesFilters(p: Place, f: Filters) {
  if (!matchesQuery(p, f.query)) return false
  if (f.categories.length && !f.categories.includes(p.category)) return false
  if (f.experience.length && !f.experience.some((id) => matchExperience(p, id))) return false
  if (f.structure.length && !f.structure.every((k) => p.amenities[k as keyof Place['amenities']])) return false
  if (f.road.length) {
    const surf = f.road.filter((id) => id === 'asfalto' || id === 'terra')
    const feat = f.road.filter((id) => id !== 'asfalto' && id !== 'terra')
    if (surf.length && !surf.some((id) => matchRoad(p, id))) return false
    if (!feat.every((id) => matchRoad(p, id))) return false
  }
  if (f.price.length && !f.price.includes(p.price)) return false
  if (f.others.length && !f.others.every((id) => matchOther(p, id))) return false
  return true
}

export const inRange = (p: Place, r: [number, number]) => p.distanceKm >= r[0] && p.distanceKm <= r[1]

export interface Ranked {
  place: Place
  score: number
  reason: string
  fit: 'otimo' | 'bom' | 'fraco'
}

/**
 * Relevância contextual (simulada):
 *  - qualidade (nota em pneus)
 *  - "vale a pilotagem"
 *  - encaixe na faixa de distância escolhida (o que o piloto quer rodar)
 *  - se o lugar justifica a distância até ele
 *  - confiança (nº de avaliações)
 */
export function rank(places: Place[], f: Filters): Ranked[] {
  const [lo, hi] = f.range
  const wide = lo === 0 && hi >= MAX_KM
  const target = lo === 0 ? hi * 0.45 : lo + (hi - lo) * 0.6
  const spread = Math.max(12, (hi - lo) * 0.55)

  const out = places.map((p) => {
    const q = p.reviewCount ? p.rating / 5 : 0.6
    const w = p.rideWorth / 5
    const rangeFit = wide ? 0.7 : Math.exp(-(((p.distanceKm - target) / spread) ** 2))
    const just = justifiedKm(p.rideWorth || 3)
    const worthFit = Math.min(1, just / Math.max(p.distanceKm, 1))
    const conf = Math.min(1, Math.log10(p.reviewCount + 1) / 2.2)
    let score = 0.32 * q + 0.24 * w + 0.22 * rangeFit + 0.14 * worthFit + 0.08 * conf
    if (wide) score = 0.32 * q + 0.2 * w + 0.28 * worthFit + 0.1 * conf + 0.1 * (1 - Math.min(1, p.distanceKm / 250))

    let reason: string
    let fit: Ranked['fit'] = 'bom'
    if (worthFit < 0.5) {
      reason = `Talvez não justifique ${p.distanceKm} km`
      fit = 'fraco'
    } else if (!wide && rangeFit > 0.75 && p.rideWorth >= 3.5) {
      reason = lo === 0 && hi <= 30 ? 'Perfeito para uma volta rápida' : `Na medida para ${lo}–${hi} km`
      fit = 'otimo'
    } else if (p.rating >= 4.5 && p.rideWorth >= 4.3) {
      reason = 'Imperdível segundo a comunidade'
      fit = 'otimo'
    } else if (p.reviewCount < 15) {
      reason = 'Poucas avaliações — seja um dos primeiros'
    } else if (p.distanceKm <= 20) {
      reason = 'Pertinho de casa'
    } else if (p.road.scenic && p.road.curves) {
      reason = 'A estrada vale o passeio'
    } else {
      reason = 'Boa opção para essa distância'
    }
    return { place: p, score, reason, fit }
  })

  const by: Record<SortKey, (a: Ranked, b: Ranked) => number> = {
    relevancia: (a, b) => b.score - a.score,
    nota: (a, b) => b.place.rating - a.place.rating,
    distancia: (a, b) => a.place.distanceKm - b.place.distanceKm,
    pilotagem: (a, b) => b.place.rideWorth - a.place.rideWorth,
    avaliacoes: (a, b) => b.place.reviewCount - a.place.reviewCount,
  }
  return out.sort(by[f.sort])
}

export const SORT_LABELS: Record<SortKey, string> = {
  relevancia: 'Relevância para o passeio',
  nota: 'Nota em pneus',
  distancia: 'Mais perto',
  pilotagem: 'Vale a pilotagem',
  avaliacoes: 'Mais avaliados',
}
