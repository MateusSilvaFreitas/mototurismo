import type { SceneVariant } from './types'

/* Rotas prontas — roteiros FICTÍCIOS montados com os destinos do protótipo. */

export interface CuratedRoute {
  id: string
  name: string
  tagline: string
  stops: string[]
  duration: 'Meio dia' | 'Dia inteiro' | 'Fim de semana' | '3 dias'
  level: 'Iniciante' | 'Intermediário' | 'Experiente'
  tags: string[]
  scene: [SceneVariant, number]
}

export const ROUTES: CuratedRoute[] = [
  {
    id: 'volta-do-cafe',
    name: 'Volta curta do café',
    tagline: 'Curvas suaves, café especial e casa antes do almoço.',
    stops: ['estrada-belchior', 'kaffee-vila-itoupava', 'garage-470'],
    duration: 'Meio dia',
    level: 'Iniciante',
    tags: ['Até 80 km', 'Asfalto', 'Café'],
    scene: ['road', 4],
  },
  {
    id: 'vale-europeu',
    name: 'Vale Europeu clássico',
    tagline: 'Enxaimel, serra de Pomerode e café colonial à beira do lago.',
    stops: ['estrada-testo-alto', 'rota-enxaimel', 'cafe-da-serra', 'linha-torta'],
    duration: 'Meio dia',
    level: 'Iniciante',
    tags: ['Enxaimel', 'Café colonial', 'Garupa'],
    scene: ['timber', 1],
  },
  {
    id: 'imigrantes-italianos',
    name: 'Caminho dos imigrantes italianos',
    tagline: 'Galeto em Guabiruba, gruta em Botuverá e o vale do Tijucas.',
    stops: ['cantina-imigrantes', 'gruta-aguas-claras', 'cafe-santuario', 'morro-da-cruz-nt'],
    duration: 'Dia inteiro',
    level: 'Iniciante',
    tags: ['Italianos', 'Vale', 'Asfalto'],
    scene: ['village', 0],
  },
  {
    id: 'arrozais-jaragua',
    name: 'Arrozais e Rio da Luz',
    tagline: 'Retas entre arrozais, café de varanda e rampa de voo livre.',
    stops: ['arrozais-massaranduba', 'cafe-rio-da-luz', 'morro-azul'],
    duration: 'Meio dia',
    level: 'Iniciante',
    tags: ['Iniciantes', 'Paisagem', 'Café'],
    scene: ['road', 4],
  },
  {
    id: 'cachoeiras-corupa',
    name: 'Rota das cachoeiras de Corupá',
    tagline: 'Curvas do Itapocu, mata atlântica e truta no almoço.',
    stops: ['curvas-itapocu', 'braco-verde', 'rota-das-cachoeiras-rest', 'cafe-da-bananeira'],
    duration: 'Dia inteiro',
    level: 'Intermediário',
    tags: ['Cachoeiras', 'Curvas', 'Terra leve'],
    scene: ['waterfall', 4],
  },
  {
    id: 'alto-vale-trail',
    name: 'Cachoeiras do Alto Vale (trail)',
    tagline: 'Terra batida, três quedas e almoço no fogão a lenha.',
    stops: ['encanto-liberdade', 'sete-quedas', 'colonia-pedrinho', 'veu-do-cedro'],
    duration: 'Dia inteiro',
    level: 'Intermediário',
    tags: ['Terra', 'Trail', 'Cachoeiras'],
    scene: ['waterfall', 2],
  },
  {
    id: 'litoral-interpraias',
    name: 'Litoral pelas Interpraias',
    tagline: 'Costões, peixe na brasa e o mar à esquerda o tempo todo.',
    stops: ['mirante-do-cabeco', 'peixaria-armacao', 'interpraias', 'costao-gaivotas'],
    duration: 'Dia inteiro',
    level: 'Iniciante',
    tags: ['Mar', 'Curvas', 'Frutos do mar'],
    scene: ['coast', 1],
  },
  {
    id: 'serra-dona-francisca',
    name: 'Subida da Dona Francisca',
    tagline: 'Café colonial no pé da serra, curvas de mata e lareira no planalto.',
    stops: ['cafe-pirabeiraba', 'serra-dona-francisca', 'cafe-planalto-campo-alegre', 'restaurante-fritz'],
    duration: 'Dia inteiro',
    level: 'Intermediário',
    tags: ['Serra', 'Planalto', 'Café colonial'],
    scene: ['road', 2],
  },
  {
    id: 'serras-escondidas',
    name: 'Serras escondidas',
    tagline: 'Major Gercino, Angelina e Anitápolis: curvas sem caminhão.',
    stops: ['major-gercino-angelina', 'garcia-angelina', 'cafe-taquaras', 'aguas-anitapolis'],
    duration: 'Dia inteiro',
    level: 'Intermediário',
    tags: ['Escondido', 'Curvas', 'Serra'],
    scene: ['road', 3],
  },
  {
    id: 'serra-catarinense',
    name: 'Serra catarinense — 2 dias',
    tagline: 'Araucárias, campos de altitude e o Rio do Rastro no segundo dia.',
    stops: ['recanto-da-truta', 'vale-araucarias', 'cafe-neblina', 'janela-de-pedra', 'serra-gelada', 'rio-do-rastro'],
    duration: 'Fim de semana',
    level: 'Intermediário',
    tags: ['Serra', 'Imperdível', 'Frio'],
    scene: ['overlook', 2],
  },
  {
    id: 'corvo-rastro',
    name: 'Corvo Branco + Rio do Rastro',
    tagline: 'As duas serras mais famosas do estado no mesmo fim de semana.',
    stops: ['aguas-anitapolis', 'corvo-branco', 'veu-alto', 'serra-gelada', 'rio-do-rastro', 'pe-da-serra'],
    duration: 'Fim de semana',
    level: 'Experiente',
    tags: ['Terra', 'Serra', 'Experientes'],
    scene: ['road', 0],
  },
  {
    id: 'litoral-sul',
    name: 'Litoral sul até Laguna',
    tagline: 'Ostras na baía, a lagoa do alto, Garopaba e os botos de Laguna.',
    stops: ['ostras-baia-norte', 'morro-da-lagoa', 'peixaria-garopaba', 'mirante-praia-do-rosa', 'molhes-laguna'],
    duration: 'Fim de semana',
    level: 'Iniciante',
    tags: ['Mar', 'Frutos do mar', 'Garupa'],
    scene: ['coast', 3],
  },
  {
    id: 'vinhos-sul',
    name: 'Vinhos e serra do sul',
    tagline: 'Cantinas vênetas, praça de Nova Veneza e a subida do Rio do Rastro.',
    stops: ['vinhos-urussanga', 'cantina-nova-veneza', 'pe-da-serra', 'rio-do-rastro', 'serra-gelada'],
    duration: 'Fim de semana',
    level: 'Intermediário',
    tags: ['Vinho', 'Serra', 'Garupa'],
    scene: ['village', 1],
  },
  {
    id: 'meio-oeste',
    name: 'Meio-oeste tirolês',
    tagline: 'Maçãs em Fraiburgo, vinho em Videira e strudel em Treze Tílias.',
    stops: ['pomar-fraiburgo', 'casa-do-vinho-videira', 'vila-tirolesa', 'cafe-tirol', 'mirante-rio-do-peixe'],
    duration: '3 dias',
    level: 'Intermediário',
    tags: ['Viagem longa', 'Estradas vazias', 'Cultura'],
    scene: ['timber', 2],
  },
]
