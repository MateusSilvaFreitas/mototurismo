export const fmt1 = (n: number) => n.toFixed(1).replace('.', ',')
export const fmtInt = (n: number) => n.toLocaleString('pt-BR')

export const TIRE_LABELS = [
  'Sem avaliações',
  'Não vale o desvio',
  'Razoável, só se estiver no caminho',
  'Bom destino, vale uma parada',
  'Vale o passeio',
  'Imperdível, vale uma viagem',
]

export const WORTH_LABELS = [
  'Sem votos ainda',
  'Não vale o desvio',
  'Só se estiver passando',
  'Vale um pequeno desvio',
  'Vale organizar um passeio',
  'Vale uma viagem exclusiva',
]

export const WORTH_SHORT = ['—', 'Não vale', 'Se passar', 'Pequeno desvio', 'Vale o passeio', 'Vale a viagem']

export const worthLevel = (w: number) => (w <= 0 ? 0 : Math.max(1, Math.min(5, Math.round(w))))

export const PRICE_LABEL = ['', 'Econômico', 'Médio', 'Premium']
export const priceSigns = (p: number) => '$'.repeat(p)

export function duration(min: number) {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}

export function relDate(iso: string) {
  const d = new Date(iso)
  const days = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (days <= 0) return 'hoje'
  if (days === 1) return 'ontem'
  if (days < 30) return `há ${days} dias`
  const m = Math.floor(days / 30)
  return m === 1 ? 'há 1 mês' : `há ${m} meses`
}

export const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

export function hourStr(h: number) {
  const hh = Math.floor(h)
  const mm = Math.round((h - hh) * 60)
  return `${String(hh).padStart(2, '0')}h${mm ? String(mm).padStart(2, '0') : ''}`
}

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
