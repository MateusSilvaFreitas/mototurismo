export type Category =
  | 'cafe'
  | 'padaria'
  | 'restaurante'
  | 'mirante'
  | 'turistico'
  | 'cachoeira'
  | 'estrada'
  | 'outros'

export type SceneVariant =
  | 'road'
  | 'cafe'
  | 'bakery'
  | 'restaurant'
  | 'overlook'
  | 'waterfall'
  | 'timber'
  | 'coast'
  | 'village'

export interface Breakdown {
  experiencia: number
  qualidade: number
  estrutura: number
  seguranca: number
  custo: number
}

export interface Amenities {
  motoParking: boolean
  bathroom: boolean
  pillion: boolean
  outdoor: boolean
  rest: boolean
}

export interface RoadInfo {
  surface: 'asfalto' | 'terra' | 'misto'
  quality: number // 1-5 qualidade do asfalto/piso
  scenic: boolean
  curves: boolean
  beginner: boolean
  note: string
}

/** horário por dia da semana (0 = domingo). null = fechado; [abre, fecha] em horas decimais */
export type Hours = Array<[number, number] | null>

export interface Review {
  id: string
  author: string
  moto: string
  rating: number
  worth: number
  date: string // ISO
  text: string
  tags: string[]
  mine?: boolean
  photo?: string
}

export interface Destination {
  id: string
  name: string
  category: Category
  city: string
  address: string
  lat: number
  lng: number
  breakdown: Breakdown
  reviewCount: number
  rideWorth: number // média 1–5
  worthVotes: number
  price: 1 | 2 | 3
  priceNote: string
  description: string
  tags: string[]
  amenities: Amenities
  road: RoadInfo
  hours: Hours
  scenic: boolean
  hidden?: boolean
  isNew?: boolean
  userCreated?: boolean
  scene: { variant: SceneVariant; palette: number; seed: number }
  photos?: string[] // data URLs (apenas destinos criados pelo usuário)
}

/** destino com valores derivados (distância, nota calculada, avaliações do usuário aplicadas) */
export interface Place extends Destination {
  rating: number
  distanceKm: number
  driveMin: number
  reviews: Review[]
  openNow: boolean
}
