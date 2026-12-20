import type { Category, Destination, Review } from './types'

// Avaliações de exemplo — autores e textos FICTÍCIOS, gerados para demonstração.
const AUTHORS = [
  ['Marina S.', 'Honda CB 500X'],
  ['Diego K.', 'BMW R 1250 GS'],
  ['Patrícia W.', 'Yamaha MT-03'],
  ['Leandro H.', 'Triumph Tiger 900'],
  ['Carla B.', 'Royal Enfield Himalayan'],
  ['Juliano R.', 'Kawasaki Versys 650'],
  ['Fernanda M.', 'Honda XRE 300'],
  ['Otávio P.', 'Harley-Davidson Street Bob'],
  ['Bruna T.', 'Yamaha Ténéré 700'],
  ['Rodrigo L.', 'Honda NC 750X'],
  ['Aline F.', 'BMW G 310 GS'],
  ['Henrique Z.', 'Ducati Multistrada V2'],
]

const TEXT: Record<Category, string[]> = {
  cafe: [
    'Café muito bem tirado e atendimento atencioso. A estrada até lá é metade da graça.',
    'Fui com garupa num domingo, estacionamos a moto na frente sem problema. Voltaria.',
    'Bom, mas lotado no fim da manhã. Chegue cedo para pegar mesa do lado de fora.',
  ],
  padaria: [
    'Parada rápida honesta, preço bom. Nada que justifique ir longe, mas cumpre bem.',
    'Pão quentinho cedo da manhã e espaço pra encostar a moto na calçada.',
    'Simples e bom. Minha parada antes de pegar estrada no sábado.',
  ],
  restaurante: [
    'Comida farta e pátio tranquilo pra deixar a moto. Atendimento rápido.',
    'Bom custo-benefício na estrada. No domingo tem fila, vale chegar antes do meio-dia.',
    'Gostei da comida; o acesso tem bastante caminhão, atenção na saída.',
  ],
  mirante: [
    'Vista absurda. Fui no fim da tarde e fiquei até escurecer.',
    'O lugar compensa cada curva. Leve casaco, venta muito lá em cima.',
    'Pouca estrutura, mas o visual é o que importa. Cuidado no trecho final.',
  ],
  turistico: [
    'Passeio tranquilo, ótimo para ir com garupa e parar pra fotos.',
    'Lugar bem cuidado e com estacionamento. A estrada até lá é bonita.',
    'Vale a visita, mas reserve tempo — dá vontade de parar em todo canto.',
  ],
  cachoeira: [
    'Água geladíssima e trilha curta. A estrada de terra estava boa na seca.',
    'Lugar lindo. Com chuva eu não iria de moto de rua.',
    'Vale o desvio. Leve toalha e chegue cedo para ter o poço só pra você.',
  ],
  estrada: [
    'Curvas gostosas e asfalto bom. Rodei ida e volta só pelo prazer.',
    'Paisagem incrível o caminho inteiro. Durante a semana quase não passa carro.',
    'Uma das melhores estradas da região. Atenção à neblina de manhã.',
  ],
  outros: [
    'Lugar diferente de tudo na região. Combinei com um fim de semana e valeu.',
    'Longe, mas a viagem compensa. Volto no inverno.',
    'Bem organizado e acolhedor com motociclistas.',
  ],
}

const TAGS: Record<Category, string[][]> = {
  cafe: [['Café excelente', 'Estacionamento tranquilo'], ['Bom para garupa'], ['Muito caro']],
  padaria: [['Preço justo'], ['Estacionamento tranquilo'], ['Preço justo', 'Comida boa']],
  restaurante: [['Comida boa', 'Preço justo'], ['Estacionamento tranquilo'], ['Estrada ruim']],
  mirante: [['Estrada bonita', 'Vale a viagem'], ['Estrada bonita'], ['Seguro']],
  turistico: [['Bom para garupa'], ['Estrada bonita', 'Seguro'], ['Banheiro bom']],
  cachoeira: [['Vale a viagem'], ['Estrada ruim'], ['Estrada bonita']],
  estrada: [['Estrada bonita', 'Vale a viagem'], ['Estrada bonita', 'Seguro'], ['Estrada bonita']],
  outros: [['Vale a viagem'], ['Comida boa'], ['Seguro']],
}

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return Math.abs(h)
}

export function sampleReviews(dest: Destination, rating: number): Review[] {
  if (dest.reviewCount === 0) return []
  const h = hash(dest.id)
  const n = Math.min(3, dest.reviewCount)
  const out: Review[] = []
  const base = new Date('2026-11-28T12:00:00')
  for (let i = 0; i < n; i++) {
    const [author, moto] = AUTHORS[(h + i * 5) % AUTHORS.length]
    const r = Math.max(1, Math.min(5, Math.round(rating + (i === 2 ? -1 : i === 1 ? 0 : 0.3))))
    const w = Math.max(1, Math.min(5, Math.round(dest.rideWorth + (i === 2 ? -0.6 : 0.2))))
    const date = new Date(base.getTime() - ((h >> (i + 2)) % 40 + i * 9) * 86400000)
    out.push({
      id: `${dest.id}-s${i}`,
      author,
      moto,
      rating: r,
      worth: w,
      date: date.toISOString(),
      text: TEXT[dest.category][i % 3],
      tags: TAGS[dest.category][i % 3],
    })
  }
  return out
}
