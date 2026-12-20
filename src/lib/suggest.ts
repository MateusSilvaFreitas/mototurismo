import { HOME } from '../data/destinations'
import type { Place } from '../data/types'
import { roadKm, minutesFor } from './geo'

export interface Leg {
  from: string
  to: string
  km: number
  min: number
}

export function routeLegs(stops: Place[], roundTrip: boolean) {
  const pts = [{ id: 'home', name: 'Casa', lat: HOME.lat, lng: HOME.lng }, ...stops]
  if (roundTrip && stops.length) pts.push({ id: 'home', name: 'Casa', lat: HOME.lat, lng: HOME.lng })
  const legs: Leg[] = []
  for (let i = 1; i < pts.length; i++) {
    const km = roadKm(pts[i - 1], pts[i])
    legs.push({ from: pts[i - 1].id, to: pts[i].id, km, min: minutesFor(km) })
  }
  const km = legs.reduce((s, l) => s + l.km, 0)
  const min = legs.reduce((s, l) => s + l.min, 0)
  return { legs, km, min }
}

export const SUGGEST_DISTANCES = [
  { id: 'd50', label: 'Até 80 km', range: [20, 80] as [number, number] },
  { id: 'd100', label: '80 a 150 km', range: [80, 150] as [number, number] },
  { id: 'd200', label: '100 a 200 km', range: [100, 200] as [number, number] },
  { id: 'd300', label: '200 a 400 km', range: [200, 400] as [number, number] },
]

export const SUGGEST_WANTS = [
  { id: 'cafe', label: 'Quero tomar um café' },
  { id: 'almoco', label: 'Quero almoçar bem' },
  { id: 'estrada', label: 'Quero uma estrada bonita' },
  { id: 'garupa', label: 'Estou com garupa' },
  { id: 'semterra', label: 'Não quero estrada de terra' },
  { id: 'novo', label: 'Quero conhecer um lugar novo' },
]

export interface Suggestion {
  stops: Place[]
  km: number
  min: number
  score: number
  highlights: string[]
}

function permutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr]
  return arr.flatMap((x, i) => permutations([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]))
}

export function suggest(all: Place[], range: [number, number], wants: string[], visited: string[]): Suggestion[] {
  const score = (p: Place) => p.rating + p.rideWorth * 1.2 + (visited.includes(p.id) ? 0 : 0.4)
  const eligible = all
    .filter((p) => {
      if (p.distanceKm > range[1] * 0.62) return false
      if (wants.includes('semterra') && p.road.surface !== 'asfalto') return false
      if (wants.includes('garupa') && !p.amenities.pillion) return false
      return p.rating >= 3.6 || p.reviewCount < 15
    })
    .sort((a, b) => score(b) - score(a))
  // mantém o cálculo rápido: os melhores + os 3 melhores de cada categoria
  const pool = eligible.slice(0, 34)
  for (const c of new Set(eligible.map((p) => p.category))) {
    for (const p of eligible.filter((x) => x.category === c).slice(0, 3)) if (!pool.includes(p)) pool.push(p)
  }

  const isFood = (p: Place) => p.category === 'cafe' || p.category === 'padaria' || p.category === 'restaurante'
  const results: Suggestion[] = []
  const n = pool.length

  const consider = (combo: Place[]) => {
    // regras de composição
    const cafes = combo.filter((p) => p.category === 'cafe' || p.category === 'padaria').length
    const meals = combo.filter((p) => p.category === 'restaurante').length
    const scenic = combo.filter((p) => ['mirante', 'estrada', 'cachoeira', 'turistico'].includes(p.category)).length
    if (cafes > 1 || meals > 1) return
    if (wants.includes('cafe') && !cafes) return
    if (wants.includes('almoco') && !meals) return
    if (combo.filter(isFood).length === combo.length && combo.length > 1) return

    let best: { order: Place[]; km: number; min: number } | null = null
    for (const order of permutations(combo)) {
      const { km, min } = routeLegs(order, true)
      if (!best || km < best.km) best = { order, km, min }
    }
    if (!best) return
    if (best.km < range[0] || best.km > range[1]) return

    const mid = (range[0] + range[1]) / 2
    let score = combo.reduce((s, p) => s + p.rating * 0.6 + p.rideWorth * 0.8, 0) / combo.length
    score -= Math.abs(best.km - mid) / (range[1] - range[0] + 1) // perto do meio da faixa
    if (wants.includes('estrada')) score += combo.filter((p) => p.road.scenic).length * 0.35 + (scenic ? 0.3 : -1)
    if (wants.includes('novo')) score += combo.filter((p) => !visited.includes(p.id)).length * 0.5
    if (combo.length === 3) score += 0.25
    score += scenic ? 0.2 : 0

    const highlights: string[] = []
    const cafe = combo.find((p) => p.category === 'cafe')
    if (cafe) highlights.push(cafe.price === 3 ? '1 cafeteria premium' : '1 cafeteria')
    if (combo.some((p) => p.category === 'padaria')) highlights.push('1 padaria')
    const mir = combo.filter((p) => p.category === 'mirante').length
    if (mir) highlights.push(mir > 1 ? `${mir} mirantes` : '1 mirante')
    if (meals) highlights.push('1 restaurante')
    if (combo.some((p) => p.category === 'cachoeira')) highlights.push('1 cachoeira')
    if (combo.some((p) => p.category === 'estrada')) highlights.push('1 estrada panorâmica')
    if (combo.some((p) => p.category === 'turistico' || p.category === 'outros')) highlights.push('1 ponto turístico')
    if (combo.filter((p) => p.road.scenic).length >= 2) highlights.push('Rota panorâmica')
    if (combo.every((p) => p.road.surface === 'asfalto')) highlights.push('100% asfalto')

    results.push({ stops: best.order, km: best.km, min: best.min, score, highlights })
  }

  for (let i = 0; i < n; i++) {
    consider([pool[i]])
    for (let j = i + 1; j < n; j++) {
      consider([pool[i], pool[j]])
      for (let k = j + 1; k < n; k++) consider([pool[i], pool[j], pool[k]])
    }
  }

  results.sort((a, b) => b.score - a.score)
  // diversidade: evita sugestões quase idênticas
  const picked: Suggestion[] = []
  for (const r of results) {
    const ids = r.stops.map((s) => s.id)
    if (picked.some((p) => p.stops.filter((s) => ids.includes(s.id)).length >= 2)) continue
    picked.push(r)
    if (picked.length >= 6) break
  }
  return picked
}
