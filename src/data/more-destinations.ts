import type { Category, Destination, Hours, RoadInfo, SceneVariant } from './types'

/* ------------------------------------------------------------------ */
/* Destinos adicionais — todos FICTÍCIOS (nomes, notas e avaliações).   */
/* Estradas e cidades reais de SC aparecem apenas como contexto.        */
/* ------------------------------------------------------------------ */

const H: Record<string, Hours> = {
  cafe: [[9, 19], null, [9, 19], [9, 19], [9, 19], [9, 20], [8.5, 20]],
  padaria: [[6.5, 12], [6, 20], [6, 20], [6, 20], [6, 20], [6, 20], [6, 18]],
  almoco: [[11, 16], null, [11, 15], [11, 15], [11, 15], [11, 22], [11, 22]],
  estrada: [[11, 15.5], [11, 15], [11, 15], [11, 15], [11, 15], [11, 15], [11, 16]],
  dia: Array(7).fill([7, 18]),
  sempre: Array(7).fill([0, 24]),
  fds: [[8, 18], null, null, null, [9, 18], [9, 19], [8, 19]],
  noite: [[12, 23], null, [18, 23], [18, 23], [18, 23], [12, 24], [12, 24]],
  visita: [[9, 17], null, [9, 17], [9, 17], [9, 17], [9, 17], [9, 18]],
}

interface Row {
  id: string
  n: string
  c: Category
  city: string
  addr: string
  ll: [number, number]
  b: [number, number, number, number, number] // experiência, qualidade, estrutura, segurança, custo
  r: number // nº de avaliações
  w: number // vale a pilotagem (média)
  p: 1 | 2 | 3
  pn: string
  d: string
  t: string[]
  a: string // P estacionamento · B banheiro · G garupa · E área externa · A descanso
  rd: [RoadInfo['surface'], number, string, string] // piso, qualidade, flags (p panorâmica, c curvas, i iniciante), nota
  h: keyof typeof H
  s: [SceneVariant, number]
  x?: 'hidden' | 'new'
}

const ROWS: Row[] = [
  /* ---------------- até 25 km ---------------- */
  {
    id: 'padaria-ponta-aguda', n: 'Padaria Ponta Aguda', c: 'padaria', city: 'Blumenau', addr: 'Rua Pedro Krauss, 300 · Ponta Aguda, Blumenau', ll: [-26.905, -49.06],
    b: [3.7, 4.1, 3.4, 4.2, 4.5], r: 188, w: 1.8, p: 1, pn: 'R$ 10–25 por pessoa',
    d: 'Pão d’água crocante e café coado no balcão. Boa para começar o dia antes de pegar a estrada, não para virar destino.', t: ['Abre cedo', 'Pão d’água', 'Rápida'],
    a: 'PB', rd: ['asfalto', 4, 'i', 'Trajeto urbano curto.'], h: 'padaria', s: ['bakery', 0],
  },
  {
    id: 'torra-garcia', n: 'Torra Garcia', c: 'cafe', city: 'Blumenau', addr: 'Rua Amazonas, 2.050 · Garcia, Blumenau', ll: [-26.94, -49.08],
    b: [4.6, 4.8, 3.8, 4.5, 4.2], r: 154, w: 2.9, p: 2, pn: 'R$ 20–40 por pessoa',
    d: 'Microtorrefação com balcão de métodos e grãos de produtores do sul de Minas. O melhor espresso da cidade para uma volta de fim de tarde.', t: ['Café especial', 'Métodos', 'Fim de tarde'],
    a: 'PBE', rd: ['asfalto', 4, 'i', 'Rua Amazonas tem trânsito no horário comercial.'], h: 'cafe', s: ['cafe', 3],
  },
  {
    id: 'mercado-colonial-testo', n: 'Mercado Colonial do Testo', c: 'outros', city: 'Blumenau', addr: 'Rua Testo Salto, 1.400 · Blumenau', ll: [-26.83, -49.12],
    b: [4.1, 4.3, 3.6, 4.4, 4.5], r: 39, w: 2.5, p: 1, pn: 'R$ 15–40 em compras',
    d: 'Galpão de produtores com queijo, salame, geleia e pastel de feira aos sábados. Leve um bauleto vazio.', t: ['Produtores locais', 'Sábado', 'Compras'],
    a: 'PBE', rd: ['asfalto', 4, 'pi', 'Estrada rural asfaltada e plana.'], h: 'fds', s: ['village', 4],
  },
  {
    id: 'pedra-branca', n: 'Mirante da Pedra Branca', c: 'mirante', city: 'Blumenau', addr: 'Estrada Nova Rússia, km 6 · Blumenau', ll: [-27.0, -49.1],
    b: [4.5, 4.4, 2.4, 3.5, 5.0], r: 58, w: 3.4, p: 1, pn: 'Gratuito',
    d: 'Laje de pedra no alto da Nova Rússia, com vista para o vale do Garcia. Os últimos 2 km são de terra e pedra solta.', t: ['Vista do vale', 'Terra', 'Nascer do sol'],
    a: 'E', rd: ['misto', 3, 'pc', '2 km finais de terra; trail ou moto alta.'], h: 'dia', s: ['overlook', 0],
  },
  {
    id: 'cachoeira-progresso', n: 'Cachoeira do Ribeirão Progresso', c: 'cachoeira', city: 'Blumenau', addr: 'Rua Progresso, final · Blumenau', ll: [-27.02, -49.04],
    b: [4.2, 4.3, 2.6, 3.4, 4.8], r: 33, w: 3.2, p: 1, pn: 'Gratuito',
    d: 'Queda pequena com poço raso a 20 minutos do centro. Ideal para um fim de tarde de verão.', t: ['Banho', 'Perto de casa', 'Escondido'],
    a: 'E', rd: ['misto', 3, 'c', 'Asfalto até o fim da rua, depois 1 km de terra.'], h: 'dia', s: ['waterfall', 4], x: 'hidden',
  },
  {
    id: 'belchior-alto', n: 'Restaurante Belchior Alto', c: 'restaurante', city: 'Gaspar', addr: 'Estrada Geral Belchior Alto, 900 · Gaspar', ll: [-26.86, -48.98],
    b: [4.2, 4.4, 4.0, 4.3, 4.1], r: 140, w: 2.6, p: 2, pn: 'R$ 45–70 por pessoa',
    d: 'Marreco recheado, repolho roxo e cuca de sobremesa, em casarão de madeira cercado de bananal.', t: ['Comida alemã', 'Marreco', 'Domingo'],
    a: 'PBGA', rd: ['asfalto', 4, 'c', 'Subida curta com curvas tranquilas.'], h: 'almoco', s: ['restaurant', 4],
  },
  {
    id: 'estrada-belchior', n: 'Estrada do Belchior', c: 'estrada', city: 'Gaspar', addr: 'Estrada Geral Belchior · Gaspar', ll: [-26.84, -48.99],
    b: [4.3, 4.2, 2.8, 4.0, 5.0], r: 92, w: 3.6, p: 1, pn: 'Gratuito',
    d: '14 km de curvas suaves entre morros e bananais, quase sem movimento. Ótima para quem está pegando confiança.', t: ['Curvas suaves', 'Pouco movimento', 'Iniciantes'],
    a: 'GE', rd: ['asfalto', 4, 'pci', 'Asfalto bom e estreito; cuidado com ciclistas.'], h: 'sempre', s: ['road', 4],
  },
  {
    id: 'ribeirao-das-pedras', n: 'Parque Ribeirão das Pedras', c: 'turistico', city: 'Indaial', addr: 'Rua Ribeirão das Pedras · Indaial', ll: [-26.92, -49.25],
    b: [4.0, 4.0, 3.8, 4.3, 4.6], r: 45, w: 2.7, p: 1, pn: 'R$ 10 entrada',
    d: 'Parque municipal com trilha curta, pontes de madeira e lanchonete. Bom para levar a garupa num passeio leve.', t: ['Trilha leve', 'Garupa', 'Família'],
    a: 'PBGEA', rd: ['asfalto', 4, 'i', 'Acesso direto pela rodovia.'], h: 'visita', s: ['village', 4],
  },
  {
    id: 'kaffee-vila-itoupava', n: 'Kaffee Vila Itoupava', c: 'cafe', city: 'Blumenau', addr: 'Rua Gustavo Zimmermann, 6.200 · Vila Itoupava, Blumenau', ll: [-26.78, -49.08],
    b: [4.4, 4.5, 4.0, 4.5, 4.2], r: 76, w: 3.2, p: 2, pn: 'R$ 30–50 por pessoa',
    d: 'Casa enxaimel com mesas no jardim e torta de requeijão com uva. O caminho pela Vila Itoupava é parte do programa.', t: ['Enxaimel', 'Jardim', 'Tortas'],
    a: 'PBGE', rd: ['asfalto', 4, 'pi', 'Estrada rural asfaltada com casas históricas.'], h: 'cafe', s: ['timber', 1],
  },

  /* ---------------- 25–50 km ---------------- */
  {
    id: 'confeitaria-testo-rega', n: 'Confeitaria Testo Rega', c: 'padaria', city: 'Pomerode', addr: 'Rua Testo Rega, 3.100 · Pomerode', ll: [-26.76, -49.2],
    b: [4.4, 4.7, 3.8, 4.5, 4.3], r: 210, w: 3.3, p: 2, pn: 'R$ 20–40 por pessoa',
    d: 'Cuca alemã de farofa alta, strudel e café com leite em caneca. Fila no sábado, mas anda rápido.', t: ['Cuca alemã', 'Strudel', 'Fila no sábado'],
    a: 'PBG', rd: ['asfalto', 4, 'pi', 'Rota rural com enxaimel no caminho.'], h: 'padaria', s: ['bakery', 1],
  },
  {
    id: 'gasthof-pommerland', n: 'Gasthof Pommerland', c: 'restaurante', city: 'Pomerode', addr: 'Rua XV de Novembro, 820 · Pomerode', ll: [-26.74, -49.17],
    b: [4.6, 4.7, 4.4, 4.6, 4.0], r: 320, w: 3.6, p: 2, pn: 'R$ 60–95 por pessoa',
    d: 'Eisbein, chucrute e salsichas da casa num salão de madeira. Pátio lateral com espaço para muitas motos.', t: ['Comida alemã', 'Pátio para motos', 'Grupos'],
    a: 'PBGA', rd: ['asfalto', 4, 'i', 'Centro de Pomerode, trânsito leve.'], h: 'almoco', s: ['restaurant', 1],
  },
  {
    id: 'morro-dos-ventos', n: 'Mirante Morro dos Ventos', c: 'mirante', city: 'Pomerode', addr: 'Estrada Ribeirão Herdt, km 4 · Pomerode', ll: [-26.69, -49.15],
    b: [4.6, 4.5, 3.0, 3.8, 4.9], r: 41, w: 3.7, p: 1, pn: 'Gratuito',
    d: 'Mirante com bancos de madeira sobre o vale do Testo. Fim de tarde com a cidade acendendo lá embaixo.', t: ['Pôr do sol', 'Bancos', 'Vale do Testo'],
    a: 'PE', rd: ['asfalto', 3, 'pc', 'Subida estreita com curvas fechadas.'], h: 'dia', s: ['overlook', 1],
  },
  {
    id: 'cafe-consul', n: 'Café Cônsul', c: 'cafe', city: 'Brusque', addr: 'Av. Cônsul Carlos Renaux, 400 · Brusque', ll: [-27.1, -48.92],
    b: [4.3, 4.4, 4.0, 4.4, 4.0], r: 98, w: 2.8, p: 2, pn: 'R$ 25–45 por pessoa',
    d: 'Café de esquina num prédio histórico têxtil, com sanduíches e doces caseiros. Parada natural indo para Nova Trento.', t: ['Prédio histórico', 'No caminho', 'Doces'],
    a: 'BG', rd: ['asfalto', 4, '', 'Rodovia Ivo Silveira com movimento.'], h: 'cafe', s: ['cafe', 0],
  },
  {
    id: 'cantina-imigrantes', n: 'Cantina Imigrantes', c: 'restaurante', city: 'Guabiruba', addr: 'Rua Lageado Baixo, 1.250 · Guabiruba', ll: [-27.085, -48.975],
    b: [4.4, 4.6, 4.0, 4.4, 4.3], r: 133, w: 3.1, p: 2, pn: 'R$ 50–75 por pessoa',
    d: 'Galeto, polenta frita e massa caseira no estilo das famílias italianas do vale. Porção generosa e preço justo.', t: ['Galeto', 'Comida italiana', 'Preço justo'],
    a: 'PBGA', rd: ['asfalto', 4, 'p', 'Vale do Lageado com paisagem agrícola.'], h: 'almoco', s: ['restaurant', 3],
  },
  {
    id: 'pico-do-imigrante', n: 'Mirante Pico do Imigrante', c: 'mirante', city: 'Timbó', addr: 'Estrada Morro Arapongas · Timbó', ll: [-26.8, -49.3],
    b: [4.4, 4.3, 2.8, 3.8, 4.9], r: 64, w: 3.5, p: 1, pn: 'Gratuito',
    d: 'Rampa no alto do morro com vista para Timbó, Indaial e Rio dos Cedros ao mesmo tempo.', t: ['Vista 360°', 'Voo livre', 'Pôr do sol'],
    a: 'PE', rd: ['misto', 3, 'pc', 'Asfalto até a metade, depois calçamento.'], h: 'dia', s: ['overlook', 3],
  },
  {
    id: 'padaria-estrada-velha', n: 'Panificadora Estrada Velha', c: 'padaria', city: 'Timbó', addr: 'Rua Blumenau, 2.900 · Timbó', ll: [-26.83, -49.27],
    b: [3.9, 4.2, 3.6, 4.2, 4.6], r: 61, w: 2.2, p: 1, pn: 'R$ 10–25 por pessoa',
    d: 'Padaria de beira de estrada com pastel assado e café coado. Boa parada técnica a caminho do Alto Vale.', t: ['Pastel assado', 'Parada técnica'],
    a: 'PB', rd: ['asfalto', 4, 'i', 'Acesso direto pela SC-477.'], h: 'padaria', s: ['bakery', 4],
  },
  {
    id: 'videiras-rodeio', n: 'Rota das Videiras de Rodeio', c: 'estrada', city: 'Rodeio', addr: 'Estrada Rodeio 12 · Rodeio', ll: [-26.92, -49.36],
    b: [4.3, 4.3, 3.0, 4.1, 5.0], r: 71, w: 3.6, p: 1, pn: 'Gratuito',
    d: 'Estradinha entre parreirais e casas de imigrantes trentinos, com capelas a cada curva.', t: ['Parreirais', 'Capelas', 'Curvas suaves'],
    a: 'GE', rd: ['asfalto', 4, 'pci', 'Asfalto estreito e bem conservado.'], h: 'sempre', s: ['road', 1],
  },
  {
    id: 'encanto-liberdade', n: 'Cachoeira Encanto do Rio Liberdade', c: 'cachoeira', city: 'Benedito Novo', addr: 'Estrada Liberdade, km 8 · Benedito Novo', ll: [-26.8, -49.4],
    b: [4.6, 4.5, 3.0, 3.6, 4.6], r: 48, w: 3.8, p: 1, pn: 'R$ 10 entrada',
    d: 'Três quedas encadeadas com poço verde. O caminho por Benedito Novo tem curvas e muita mata.', t: ['Banho', 'Terra', 'Mata'],
    a: 'PBE', rd: ['misto', 3, 'pc', '5 km de terra compactada.'], h: 'dia', s: ['waterfall', 1],
  },
  {
    id: 'alambique-luiz-alves', n: 'Alambique Serra Luiz Alves', c: 'outros', city: 'Luiz Alves', addr: 'Estrada Ribeirão Máximo · Luiz Alves', ll: [-26.72, -48.93],
    b: [4.3, 4.5, 3.8, 4.3, 4.2], r: 87, w: 3.3, p: 2, pn: 'Visita R$ 20 · produtos à parte',
    d: 'Visita a um alambique familiar com degustação — só para a garupa, quem pilota leva a garrafa no bauleto.', t: ['Visita guiada', 'Para levar', 'Garupa'],
    a: 'PBGE', rd: ['asfalto', 4, 'pc', 'Estrada sinuosa entre bananais.'], h: 'visita', s: ['village', 1],
  },
  {
    id: 'arrozais-massaranduba', n: 'Arrozais de Massaranduba', c: 'estrada', city: 'Massaranduba', addr: 'Estrada Guarani-Açu · Massaranduba', ll: [-26.61, -49.01],
    b: [4.4, 4.3, 2.8, 4.2, 5.0], r: 52, w: 3.6, p: 1, pn: 'Gratuito',
    d: 'Retas e curvas longas cortando arrozais espelhados. Em novembro, o verde é absurdo.', t: ['Arrozais', 'Iniciantes', 'Fotos'],
    a: 'GE', rd: ['asfalto', 4, 'pi', 'Plana e tranquila; atenção a máquinas agrícolas.'], h: 'sempre', s: ['road', 4],
  },
  {
    id: 'vale-das-pedras-ilhota', n: 'Restaurante Vale das Pedras', c: 'restaurante', city: 'Ilhota', addr: 'Rodovia Jorge Lacerda, km 19 · Ilhota', ll: [-26.88, -48.83],
    b: [3.9, 4.1, 3.8, 4.0, 4.5], r: 64, w: 2.4, p: 1, pn: 'Buffet R$ 38',
    d: 'Buffet de comida caseira na rodovia, rápido e barato. Funciona bem na volta do litoral.', t: ['Buffet', 'Barato', 'Na rodovia'],
    a: 'PBA', rd: ['asfalto', 3, '', 'Rodovia movimentada.'], h: 'estrada', s: ['restaurant', 0],
  },
  {
    id: 'cafe-colonial-guabiruba', n: 'Café Colonial Lageado Alto', c: 'cafe', city: 'Guabiruba', addr: 'Estrada Lageado Alto, 3.300 · Guabiruba', ll: [-27.08, -48.98],
    b: [4.3, 4.5, 3.8, 4.3, 4.0], r: 44, w: 3.0, p: 2, pn: 'R$ 59 por pessoa',
    d: 'Café colonial de fim de semana com pão de milho, linguiça e geleias, numa propriedade com açude.', t: ['Café colonial', 'Fim de semana', 'Açude'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'Estrada rural com paisagem de vale.'], h: 'fds', s: ['cafe', 4],
  },
  {
    id: 'encano-alto', n: 'Cachoeira do Encano Alto', c: 'cachoeira', city: 'Indaial', addr: 'Estrada Encano Alto · Indaial', ll: [-26.96, -49.27],
    b: [4.3, 4.2, 2.4, 3.4, 4.8], r: 29, w: 3.3, p: 1, pn: 'Gratuito',
    d: 'Queda escondida no meio do reflorestamento. Pouca gente e água gelada o ano todo.', t: ['Escondido', 'Terra', 'Água gelada'],
    a: 'E', rd: ['terra', 2, 'c', '6 km de terra com subidas; evite com chuva.'], h: 'dia', s: ['waterfall', 2], x: 'hidden',
  },
  {
    id: 'rafting-itajai', n: 'Base de Rafting Itajaí-Açu', c: 'turistico', city: 'Apiúna', addr: 'Rodovia BR-470, km 108 · Apiúna', ll: [-27.04, -49.39],
    b: [4.7, 4.6, 4.2, 4.5, 4.0], r: 112, w: 3.9, p: 2, pn: 'R$ 120 descida',
    d: 'Descida de bote em corredeiras do Itajaí-Açu com guia. Combina com almoço na Parada do Tropeiro, ali do lado.', t: ['Aventura', 'Rafting', 'Grupo'],
    a: 'PBGA', rd: ['asfalto', 3, 'p', 'BR-470 com caminhões; trecho bonito à beira do rio.'], h: 'visita', s: ['waterfall', 4],
  },

  /* ---------------- 50–100 km ---------------- */
  {
    id: 'cafe-rio-da-luz', n: 'Café Rio da Luz', c: 'cafe', city: 'Jaraguá do Sul', addr: 'Estrada Rio da Luz, km 12 · Jaraguá do Sul', ll: [-26.55, -49.2],
    b: [4.6, 4.7, 4.2, 4.5, 4.1], r: 67, w: 3.8, p: 2, pn: 'R$ 35–55 por pessoa',
    d: 'Casa de imigrantes restaurada com café coado, torta de nata e varanda sobre a roça. A estrada do Rio da Luz é linda.', t: ['Varanda', 'Estrada rural', 'Torta de nata'],
    a: 'PBGEA', rd: ['asfalto', 4, 'pc', 'Asfalto bom entre propriedades rurais.'], h: 'cafe', s: ['cafe', 1],
  },
  {
    id: 'braco-verde', n: 'Cachoeira do Braço Verde', c: 'cachoeira', city: 'Schroeder', addr: 'Estrada Rio Bracinho Alto · Schroeder', ll: [-26.4, -49.12],
    b: [4.6, 4.6, 2.8, 3.6, 4.7], r: 7, w: 3.8, p: 1, pn: 'Gratuito',
    d: 'Queda alta num vale fechado de mata atlântica. Os últimos 3 km sobem em terra batida.', t: ['Mata atlântica', 'Terra', 'Trilha'],
    a: 'E', rd: ['misto', 3, 'pc', '3 km finais de terra.'], h: 'dia', s: ['waterfall', 4], x: 'new',
  },
  {
    id: 'rota-das-cachoeiras-rest', n: 'Restaurante Rota das Cachoeiras', c: 'restaurante', city: 'Corupá', addr: 'Rua Ano Bom, 540 · Corupá', ll: [-26.43, -49.24],
    b: [4.3, 4.4, 4.1, 4.3, 4.2], r: 95, w: 3.2, p: 2, pn: 'R$ 45–70 por pessoa',
    d: 'Truta e bolinho de banana-da-terra no meio do roteiro das cachoeiras de Corupá. Estacionamento amplo.', t: ['Truta', 'Banana-da-terra', 'Estacionamento'],
    a: 'PBGA', rd: ['asfalto', 4, 'pc', 'Acesso pela SC-416.'], h: 'almoco', s: ['restaurant', 4],
  },
  {
    id: 'cafe-da-bananeira', n: 'Café da Bananeira', c: 'cafe', city: 'Corupá', addr: 'Estrada Rio Novo, 1.200 · Corupá', ll: [-26.44, -49.27],
    b: [4.4, 4.4, 3.8, 4.4, 4.3], r: 52, w: 3.3, p: 2, pn: 'R$ 25–45 por pessoa',
    d: 'Quiosque entre bananais com café, bolo de banana e sorvete artesanal. Parada simpática na volta das cachoeiras.', t: ['Bolo de banana', 'Ao ar livre', 'Sorvete'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'Estrada rural asfaltada.'], h: 'cafe', s: ['cafe', 4],
  },
  {
    id: 'mercado-peixe-itajai', n: 'Mercado do Peixe da Barra', c: 'restaurante', city: 'Itajaí', addr: 'Rua Blumenau, 50 · Centro, Itajaí', ll: [-26.905, -48.665],
    b: [4.2, 4.5, 3.8, 4.0, 4.3], r: 380, w: 2.6, p: 2, pn: 'R$ 50–90 por pessoa',
    d: 'Boxes de frutos do mar na beira do rio, com sequência de camarão. Barulhento e ótimo.', t: ['Frutos do mar', 'Movimentado', 'Sequência de camarão'],
    a: 'BG', rd: ['asfalto', 3, '', 'BR-470 até Itajaí; estacionamento disputado.'], h: 'almoco', s: ['coast', 0],
  },
  {
    id: 'mirante-do-cabeco', n: 'Mirante do Cabeço', c: 'mirante', city: 'Penha', addr: 'Estrada do Cabeço · Penha', ll: [-26.785, -48.62],
    b: [4.6, 4.6, 3.2, 4.1, 4.9], r: 120, w: 3.7, p: 1, pn: 'Gratuito',
    d: 'Ponta rochosa com vista para as praias de Penha e as ilhas. Vá cedo para fugir do calor e do trânsito.', t: ['Mar', 'Ilhas', 'Amanhecer'],
    a: 'PE', rd: ['asfalto', 4, 'pc', 'Subida curta e asfaltada.'], h: 'dia', s: ['coast', 1],
  },
  {
    id: 'peixaria-armacao', n: 'Peixaria Armação', c: 'restaurante', city: 'Penha', addr: 'Av. São João, 1.200 · Armação, Penha', ll: [-26.77, -48.635],
    b: [4.6, 4.8, 4.0, 4.3, 4.0], r: 260, w: 3.5, p: 2, pn: 'R$ 70–110 por pessoa',
    d: 'Peixe do dia na brasa, com pirão e mesas de frente para os barcos de pesca.', t: ['Peixe na brasa', 'Pé na areia', 'Vista'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'Litoral com trânsito no verão.'], h: 'almoco', s: ['coast', 3],
  },
  {
    id: 'lagoa-barra-velha', n: 'Orla da Lagoa de Barra Velha', c: 'turistico', city: 'Barra Velha', addr: 'Av. Beira-Lagoa · Barra Velha', ll: [-26.63, -48.69],
    b: [4.0, 4.0, 3.8, 4.0, 4.6], r: 70, w: 2.8, p: 1, pn: 'Gratuito',
    d: 'Calçadão entre a lagoa e o mar, com quiosques e pôr do sol na água. Passeio tranquilo para a garupa.', t: ['Lagoa', 'Pôr do sol', 'Garupa'],
    a: 'PBGE', rd: ['asfalto', 4, 'i', 'BR-101 movimentada até o acesso.'], h: 'sempre', s: ['coast', 3],
  },
  {
    id: 'interpraias', n: 'Estrada Interpraias', c: 'estrada', city: 'Balneário Camboriú', addr: 'Av. Interpraias · Balneário Camboriú', ll: [-27.02, -48.6],
    b: [4.7, 4.6, 3.6, 4.0, 5.0], r: 340, w: 4.0, p: 1, pn: 'Gratuito',
    d: 'Curvas coladas no costão com o mar à esquerda o tempo todo. De manhã cedo e fora de temporada é perfeita.', t: ['Costão', 'Curvas', 'Mar'],
    a: 'PGE', rd: ['asfalto', 4, 'pc', 'Muito movimento no verão; vá cedo.'], h: 'sempre', s: ['coast', 1],
  },
  {
    id: 'cafe-laranjeiras', n: 'Café Mirante Laranjeiras', c: 'cafe', city: 'Balneário Camboriú', addr: 'Av. Interpraias, 1.900 · Balneário Camboriú', ll: [-27.025, -48.615],
    b: [4.3, 4.3, 4.0, 4.3, 3.4], r: 156, w: 3.0, p: 3, pn: 'R$ 50–80 por pessoa',
    d: 'Café com terraço sobre a praia de Laranjeiras. Caro, mas a vista paga parte da conta.', t: ['Terraço', 'Vista para o mar', 'Caro'],
    a: 'BGE', rd: ['asfalto', 4, 'pc', 'Na Interpraias; estacionamento escasso.'], h: 'cafe', s: ['coast', 2],
  },
  {
    id: 'bistro-enseada', n: 'Bistrô Enseada', c: 'restaurante', city: 'Porto Belo', addr: 'Av. Hilário Pereira, 300 · Porto Belo', ll: [-27.16, -48.55],
    b: [4.5, 4.6, 4.2, 4.4, 3.6], r: 98, w: 3.0, p: 3, pn: 'R$ 100–160 por pessoa',
    d: 'Ostras gratinadas e moqueca de frutos do mar de frente para a enseada calma de Porto Belo.', t: ['Ostras', 'Moqueca', 'Enseada'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'Pela BR-101 ou pela Interpraias.'], h: 'noite', s: ['coast', 3],
  },
  {
    id: 'morro-da-cruz-nt', n: 'Mirante do Morro da Cruz', c: 'mirante', city: 'Nova Trento', addr: 'Estrada do Morro da Cruz · Nova Trento', ll: [-27.3, -48.94],
    b: [4.5, 4.5, 3.4, 4.2, 4.8], r: 61, w: 3.6, p: 1, pn: 'Gratuito',
    d: 'Cruz no topo com vista para o vale do Rio Tijucas. A subida é curta, asfaltada e cheia de curvas.', t: ['Vale do Tijucas', 'Curvas', 'Fotos'],
    a: 'PE', rd: ['asfalto', 4, 'pc', 'Subida asfaltada íngreme.'], h: 'dia', s: ['overlook', 1],
  },
  {
    id: 'major-gercino-angelina', n: 'Estrada Major Gercino–Angelina', c: 'estrada', city: 'Major Gercino', addr: 'SC-410 · Major Gercino → Angelina', ll: [-27.42, -48.95],
    b: [4.8, 4.7, 2.8, 3.9, 5.0], r: 44, w: 4.2, p: 1, pn: 'Gratuito',
    d: 'Pouca gente conhece: 30 km de curvas encadeadas subindo a serra, sem caminhão e sem radar.', t: ['Curvas', 'Escondido', 'Serra'],
    a: 'GE', rd: ['asfalto', 4, 'pc', 'Asfalto com remendos pontuais; acostamento quase inexistente.'], h: 'sempre', s: ['road', 2], x: 'hidden',
  },
  {
    id: 'cafe-mirante-rio-do-sul', n: 'Café do Mirante', c: 'cafe', city: 'Rio do Sul', addr: 'Rua do Mirante, 80 · Rio do Sul', ll: [-27.21, -49.64],
    b: [4.2, 4.2, 4.0, 4.3, 4.1], r: 60, w: 2.9, p: 2, pn: 'R$ 25–45 por pessoa',
    d: 'Café no alto do bairro com vista para o encontro dos rios. Boa parada no caminho para a serra.', t: ['Vista da cidade', 'No caminho', 'Bolos'],
    a: 'PBG', rd: ['asfalto', 4, '', 'BR-470 até Rio do Sul.'], h: 'cafe', s: ['cafe', 3],
  },
  {
    id: 'perau-alto', n: 'Cachoeira Perau Alto', c: 'cachoeira', city: 'Ibirama', addr: 'Estrada Ribeirão Taquaras · Ibirama', ll: [-27.03, -49.55],
    b: [4.4, 4.4, 2.6, 3.5, 4.8], r: 35, w: 3.6, p: 1, pn: 'Gratuito',
    d: 'Paredão com queda dupla num vale de pasto e mata. Estrada de terra boa na estiagem.', t: ['Queda dupla', 'Terra', 'Pouco movimento'],
    a: 'E', rd: ['terra', 3, 'pc', '8 km de terra; com chuva, só trail.'], h: 'dia', s: ['waterfall', 0],
  },
  {
    id: 'mirante-barragem', n: 'Mirante da Barragem', c: 'mirante', city: 'José Boiteux', addr: 'Estrada da Barragem · José Boiteux', ll: [-26.95, -49.66],
    b: [4.2, 4.1, 2.8, 3.8, 4.8], r: 22, w: 3.3, p: 1, pn: 'Gratuito',
    d: 'Vista do lago da barragem cercado de mata. Lugar quieto, quase sem visitantes durante a semana.', t: ['Lago', 'Silêncio', 'Escondido'],
    a: 'PE', rd: ['misto', 3, 'p', 'Asfalto até José Boiteux, depois terra.'], h: 'dia', s: ['overlook', 4], x: 'hidden',
  },
  {
    id: 'colonia-pedrinho', n: 'Restaurante Colônia Pedrinho', c: 'restaurante', city: 'Doutor Pedrinho', addr: 'Rua Principal, 300 · Doutor Pedrinho', ll: [-26.71, -49.48],
    b: [4.2, 4.4, 3.8, 4.2, 4.5], r: 41, w: 2.9, p: 1, pn: 'Buffet R$ 40',
    d: 'Fogão a lenha, aipim frito e frango caipira. O almoço certo depois das cachoeiras da região.', t: ['Fogão a lenha', 'Caipira', 'Preço justo'],
    a: 'PBGA', rd: ['asfalto', 3, 'pc', 'SC-477 sinuosa.'], h: 'estrada', s: ['restaurant', 4],
  },
  {
    id: 'serra-vidal-ramos', n: 'Serra de Vidal Ramos', c: 'estrada', city: 'Vidal Ramos', addr: 'SC-350 · Vidal Ramos', ll: [-27.39, -49.36],
    b: [4.6, 4.5, 2.8, 3.8, 5.0], r: 37, w: 4.0, p: 1, pn: 'Gratuito',
    d: 'Serra curta e técnica entre Vidal Ramos e o Alto Vale, com mirantes improvisados no acostamento.', t: ['Serra', 'Técnica', 'Escondido'],
    a: 'GE', rd: ['asfalto', 3, 'pc', 'Curvas fechadas e asfalto irregular em trechos.'], h: 'sempre', s: ['road', 3], x: 'hidden',
  },
  {
    id: 'padaria-cebola-dourada', n: 'Padaria Cebola Dourada', c: 'padaria', city: 'Ituporanga', addr: 'Rua Vereador Joaquim Boing, 70 · Ituporanga', ll: [-27.4, -49.6],
    b: [3.9, 4.2, 3.6, 4.2, 4.5], r: 33, w: 2.0, p: 1, pn: 'R$ 10–25 por pessoa',
    d: 'Padaria de cidade pequena com pão de cebola famoso. Ótima se estiver passando pelo Alto Vale.', t: ['Pão de cebola', 'No caminho'],
    a: 'PB', rd: ['asfalto', 3, '', 'Acesso urbano.'], h: 'padaria', s: ['bakery', 2],
  },
  {
    id: 'caminho-do-arroz', n: 'Restaurante Caminho do Arroz', c: 'restaurante', city: 'Guaramirim', addr: 'Rodovia SC-108, km 31 · Guaramirim', ll: [-26.47, -49.0],
    b: [3.8, 4.0, 3.8, 4.0, 4.3], r: 58, w: 2.3, p: 1, pn: 'Buffet R$ 39',
    d: 'Buffet simples de rodovia com arroz de casca e peixe frito. Cumpre a função de almoço no caminho.', t: ['Buffet', 'Peixe frito'],
    a: 'PBA', rd: ['asfalto', 3, '', 'Rodovia com movimento de caminhões.'], h: 'estrada', s: ['restaurant', 2],
  },
  {
    id: 'armacao-piedade', n: 'Mirante da Armação da Piedade', c: 'mirante', city: 'Governador Celso Ramos', addr: 'Estrada da Armação · Gov. Celso Ramos', ll: [-27.31, -48.55],
    b: [4.7, 4.6, 3.2, 4.1, 4.9], r: 90, w: 3.8, p: 1, pn: 'Gratuito',
    d: 'Costão sobre uma vila de pescadores com igreja histórica. A estrada litorânea até lá é estreita e muito bonita.', t: ['Vila de pescadores', 'Mar', 'Estrada litorânea'],
    a: 'PE', rd: ['asfalto', 3, 'pc', 'Estrada litorânea estreita, sem acostamento.'], h: 'dia', s: ['coast', 2],
  },
  {
    id: 'garcia-angelina', n: 'Cachoeira do Garcia', c: 'cachoeira', city: 'Angelina', addr: 'Estrada Garcia · Angelina', ll: [-27.57, -48.99],
    b: [4.6, 4.5, 2.6, 3.6, 4.8], r: 31, w: 3.8, p: 1, pn: 'Gratuito',
    d: 'Sequência de quedas e piscinas naturais no meio da serra de Angelina. Combine com a estrada de Major Gercino.', t: ['Piscinas naturais', 'Serra', 'Escondido'],
    a: 'E', rd: ['misto', 3, 'pc', '4 km de terra no final.'], h: 'dia', s: ['waterfall', 2], x: 'hidden',
  },

  /* ---------------- 100–150 km ---------------- */
  {
    id: 'cafe-pirabeiraba', n: 'Café Colonial Pirabeiraba', c: 'cafe', city: 'Joinville', addr: 'Estrada Dona Francisca, km 18 · Pirabeiraba, Joinville', ll: [-26.2, -48.92],
    b: [4.6, 4.7, 4.4, 4.6, 4.1], r: 140, w: 3.9, p: 2, pn: 'R$ 75 por pessoa (café colonial)',
    d: 'Café colonial completo no pé da Serra Dona Francisca. Coma antes de subir — ou na volta, como prêmio.', t: ['Café colonial', 'Pé da serra', 'Fim de semana'],
    a: 'PBGEA', rd: ['asfalto', 4, 'p', 'SC-418 com movimento de caminhões até a serra.'], h: 'fds', s: ['cafe', 4],
  },
  {
    id: 'serra-dona-francisca', n: 'Estrada da Serra Dona Francisca', c: 'estrada', city: 'Joinville → Campo Alegre', addr: 'SC-418 · Joinville até Campo Alegre', ll: [-26.17, -49.08],
    b: [4.9, 4.8, 3.4, 3.9, 5.0], r: 260, w: 4.6, p: 1, pn: 'Gratuito',
    d: 'Subida histórica de mata atlântica com curvas sem fim até o planalto. Uma das serras preferidas de quem roda pelo norte do estado.', t: ['Serra histórica', 'Curvas', 'Mata atlântica'],
    a: 'GE', rd: ['asfalto', 4, 'pc', 'Neblina frequente no alto; caminhões lentos na subida.'], h: 'sempre', s: ['road', 2],
  },
  {
    id: 'cafe-planalto-campo-alegre', n: 'Café do Planalto', c: 'cafe', city: 'Campo Alegre', addr: 'Rua Coronel Bueno Franco, 120 · Campo Alegre', ll: [-26.19, -49.27],
    b: [4.5, 4.5, 4.0, 4.6, 4.2], r: 58, w: 3.8, p: 2, pn: 'R$ 30–50 por pessoa',
    d: 'Chocolate quente, pinhão na chapa e lareira. O lugar certo depois de subir a Dona Francisca.', t: ['Lareira', 'Pinhão', 'Depois da serra'],
    a: 'PBGA', rd: ['asfalto', 4, 'p', 'Planalto com retas e frio.'], h: 'cafe', s: ['cafe', 2],
  },
  {
    id: 'padaria-dona-francisca', n: 'Padaria Dona Francisca', c: 'padaria', city: 'Campo Alegre', addr: 'Rodovia SC-418, km 50 · Campo Alegre', ll: [-26.195, -49.26],
    b: [4.0, 4.4, 3.8, 4.3, 4.4], r: 5, w: 2.6, p: 1, pn: 'R$ 15–30 por pessoa',
    d: 'Pão caseiro e salame do planalto na beira da rodovia. Parada rápida para esquentar as mãos.', t: ['Salame', 'Pão caseiro', 'Parada rápida'],
    a: 'PB', rd: ['asfalto', 4, 'p', 'Na SC-418, logo após a serra.'], h: 'padaria', s: ['bakery', 2], x: 'new',
  },
  {
    id: 'restaurante-fritz', n: 'Restaurante Fritz', c: 'restaurante', city: 'São Bento do Sul', addr: 'Rua Jorge Lacerda, 500 · São Bento do Sul', ll: [-26.25, -49.38],
    b: [4.3, 4.5, 4.0, 4.4, 4.1], r: 77, w: 3.0, p: 2, pn: 'R$ 55–85 por pessoa',
    d: 'Comida alemã de planalto, com sopa de batata e marreco. Fecha bem um bate-volta pela Dona Francisca.', t: ['Comida alemã', 'Planalto', 'Sopa'],
    a: 'PBGA', rd: ['asfalto', 4, 'p', 'BR-280/SC-418 com paisagem de planalto.'], h: 'almoco', s: ['restaurant', 2],
  },
  {
    id: 'pedra-da-saudade', n: 'Mirante Pedra da Saudade', c: 'mirante', city: 'Rio Negrinho', addr: 'Estrada Serrinha · Rio Negrinho', ll: [-26.25, -49.52],
    b: [4.4, 4.3, 2.6, 3.8, 4.9], r: 26, w: 3.6, p: 1, pn: 'Gratuito',
    d: 'Pedra sobre o vale com araucárias até onde a vista alcança. Silêncio total no fim da tarde.', t: ['Araucárias', 'Silêncio', 'Escondido'],
    a: 'E', rd: ['terra', 3, 'p', '3 km de terra batida.'], h: 'dia', s: ['overlook', 2], x: 'hidden',
  },
  {
    id: 'sao-chico-historico', n: 'Centro Histórico de São Chico', c: 'turistico', city: 'São Francisco do Sul', addr: 'Rua Babitonga · Centro Histórico, São Francisco do Sul', ll: [-26.24, -48.64],
    b: [4.6, 4.6, 4.0, 4.4, 4.4], r: 180, w: 3.9, p: 1, pn: 'Gratuito · museus à parte',
    d: 'Casario colonial colorido na baía da Babitonga, museu do mar e sorveteria na orla. Passeio ótimo para fazer com garupa.', t: ['Casario colonial', 'Baía', 'Garupa'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'BR-280 com movimento de caminhões do porto.'], h: 'visita', s: ['coast', 2],
  },
  {
    id: 'termas-cubatao', n: 'Restaurante Termas do Cubatão', c: 'restaurante', city: 'Santo Amaro da Imperatriz', addr: 'Rodovia BR-282, km 10 · Santo Amaro da Imperatriz', ll: [-27.7, -48.78],
    b: [4.3, 4.4, 4.2, 4.3, 3.9], r: 95, w: 3.2, p: 2, pn: 'R$ 60–90 por pessoa',
    d: 'Restaurante ao lado das águas termais, com truta e pastel de pinhão. Ponto de partida para subir a BR-282.', t: ['Águas termais', 'Truta', 'Pé da serra'],
    a: 'PBGA', rd: ['asfalto', 4, 'p', 'BR-282 com bom asfalto.'], h: 'almoco', s: ['restaurant', 4],
  },
  {
    id: 'aguas-anitapolis', n: 'Estrada das Águas de Anitápolis', c: 'estrada', city: 'Anitápolis', addr: 'SC-407 · Rancho Queimado → Anitápolis', ll: [-27.9, -49.13],
    b: [4.7, 4.6, 3.0, 3.9, 5.0], r: 48, w: 4.2, p: 1, pn: 'Gratuito',
    d: 'Descida por um vale estreito com rios, cachoeiras na beira da pista e quase nenhum carro.', t: ['Rios', 'Pouco movimento', 'Curvas'],
    a: 'GE', rd: ['asfalto', 3, 'pc', 'Asfalto irregular em trechos; atenção a cascalho.'], h: 'sempre', s: ['road', 4],
  },
  {
    id: 'cafe-taquaras', n: 'Café Colonial Taquaras', c: 'cafe', city: 'Rancho Queimado', addr: 'Estrada Taquaras, km 3 · Rancho Queimado', ll: [-27.7, -49.0],
    b: [4.5, 4.6, 4.2, 4.5, 4.1], r: 110, w: 3.8, p: 2, pn: 'R$ 65 por pessoa (café colonial)',
    d: 'Café colonial com morangos da região e vista para os campos de Rancho Queimado. Clima de serra o ano todo.', t: ['Morangos', 'Café colonial', 'Clima de serra'],
    a: 'PBGEA', rd: ['asfalto', 4, 'pc', 'BR-282 com curvas de serra.'], h: 'fds', s: ['cafe', 2],
  },
  {
    id: 'barro-branco', n: 'Cachoeira do Barro Branco', c: 'cachoeira', city: 'Alfredo Wagner', addr: 'Estrada Barro Branco · Alfredo Wagner', ll: [-27.75, -49.36],
    b: [4.7, 4.6, 2.8, 3.6, 4.7], r: 40, w: 4.0, p: 1, pn: 'R$ 10 entrada',
    d: 'Queda alta com paredão de pedra e poço profundo. Ótima parada antes de encarar a SC-110 rumo a Urubici.', t: ['Paredão', 'Banho', 'Rumo à serra'],
    a: 'PBE', rd: ['misto', 3, 'pc', '2 km de terra após a BR-282.'], h: 'dia', s: ['waterfall', 2],
  },
  {
    id: 'parada-do-pinhao', n: 'Parada do Pinhão', c: 'restaurante', city: 'Bom Retiro', addr: 'BR-282, km 115 · Bom Retiro', ll: [-27.8, -49.49],
    b: [4.0, 4.2, 4.0, 4.1, 4.2], r: 66, w: 2.9, p: 2, pn: 'R$ 45–70 por pessoa',
    d: 'Entrevero de pinhão e sopa de capeletti à beira da BR-282. Lareira acesa de maio a setembro.', t: ['Pinhão', 'Lareira', 'Na rodovia'],
    a: 'PBGA', rd: ['asfalto', 3, 'p', 'BR-282 no planalto, muito caminhão.'], h: 'estrada', s: ['restaurant', 2],
  },
  {
    id: 'cafe-pinheiro-velho', n: 'Café Pinheiro Velho', c: 'cafe', city: 'Bom Retiro', addr: 'Estrada Campo Novo · Bom Retiro', ll: [-27.82, -49.5],
    b: [4.4, 4.4, 3.8, 4.4, 4.2], r: 8, w: 3.5, p: 2, pn: 'R$ 30–50 por pessoa',
    d: 'Galpão de madeira sob uma araucária centenária, com bolo de fubá e café de chaleira.', t: ['Araucária', 'Café de chaleira', 'Rústico'],
    a: 'PBGE', rd: ['asfalto', 3, 'p', 'Acesso curto de terra após a rodovia.'], h: 'fds', s: ['cafe', 0], x: 'new',
  },
  {
    id: 'alto-da-cebola', n: 'Mirante Alto da Cebola', c: 'mirante', city: 'Ituporanga', addr: 'Estrada Serra Ituporanga · Ituporanga', ll: [-27.45, -49.55],
    b: [4.3, 4.2, 2.6, 3.8, 4.9], r: 19, w: 3.5, p: 1, pn: 'Gratuito',
    d: 'Vista para as plantações em curvas de nível do Alto Vale. Bonito de verdade no inverno com geada.', t: ['Geada', 'Plantações', 'Escondido'],
    a: 'E', rd: ['misto', 3, 'p', 'Calçamento e terra no último trecho.'], h: 'dia', s: ['overlook', 4], x: 'hidden',
  },
  {
    id: 'morro-da-lagoa', n: 'Mirante do Morro da Lagoa', c: 'mirante', city: 'Florianópolis', addr: 'Rod. João Paulo · Florianópolis', ll: [-27.59, -48.47],
    b: [4.8, 4.7, 3.8, 4.2, 4.9], r: 410, w: 4.0, p: 1, pn: 'Gratuito',
    d: 'Vista da lagoa, das dunas e do mar aberto ao mesmo tempo. Chegue antes das 9h para pegar estacionamento.', t: ['Lagoa', 'Dunas', 'Muito movimento'],
    a: 'PBE', rd: ['asfalto', 4, 'pc', 'Trânsito pesado na ilha; vá cedo.'], h: 'sempre', s: ['coast', 4],
  },
  {
    id: 'ostras-baia-norte', n: 'Ostras da Baía Norte', c: 'restaurante', city: 'Florianópolis', addr: 'Rod. Gilson da Costa Xavier · Florianópolis', ll: [-27.51, -48.52],
    b: [4.6, 4.8, 4.0, 4.3, 3.6], r: 300, w: 3.5, p: 3, pn: 'R$ 110–180 por pessoa',
    d: 'Ostras do cultivo em frente, gratinadas ou ao bafo, num deck sobre a baía. Pôr do sol imperdível.', t: ['Ostras', 'Deck', 'Pôr do sol'],
    a: 'PBGE', rd: ['asfalto', 3, 'p', 'BR-101 + trânsito da ilha.'], h: 'noite', s: ['coast', 3],
  },
  {
    id: 'tropeiro-mafra', n: 'Restaurante Tropeiro do Planalto', c: 'restaurante', city: 'Mafra', addr: 'BR-116, km 10 · Mafra', ll: [-26.11, -49.8],
    b: [3.8, 4.0, 3.8, 3.9, 4.3], r: 45, w: 2.4, p: 1, pn: 'Buffet R$ 42',
    d: 'Churrasco e buffet de beira de BR-116. Útil numa viagem pelo planalto norte, sem ser destino.', t: ['Churrasco', 'BR-116', 'No caminho'],
    a: 'PBA', rd: ['asfalto', 3, '', 'BR-116 com tráfego pesado.'], h: 'estrada', s: ['restaurant', 0],
  },

  /* ---------------- 150–200 km ---------------- */
  {
    id: 'janela-de-pedra', n: 'Mirante Janela de Pedra', c: 'mirante', city: 'Urubici', addr: 'Estrada Rio dos Bugres · Urubici', ll: [-28.07, -49.5],
    b: [5.0, 4.9, 3.6, 4.3, 5.0], r: 140, w: 4.8, p: 1, pn: 'R$ 15 entrada',
    d: 'Arco de rocha esculpido pelo vento, com campos de altitude e araucárias em volta. Um dos símbolos da serra.', t: ['Arco de pedra', 'Campos de altitude', 'Imperdível'],
    a: 'PBGE', rd: ['misto', 3, 'pc', 'Últimos 5 km de terra; acessível para big trail.'], h: 'dia', s: ['overlook', 2],
  },
  {
    id: 'veu-alto', n: 'Cascata Véu Alto', c: 'cachoeira', city: 'Urubici', addr: 'Estrada Santa Tereza · Urubici', ll: [-28.0, -49.55],
    b: [4.8, 4.7, 3.4, 4.0, 4.6], r: 85, w: 4.4, p: 1, pn: 'R$ 15 entrada',
    d: 'Queda fina de mais de 60 m que vira véu com o vento. No inverno, as pedras em volta congelam.', t: ['Queda alta', 'Inverno', 'Serra'],
    a: 'PBE', rd: ['misto', 3, 'pc', 'Terra compactada nos últimos 4 km.'], h: 'dia', s: ['waterfall', 2],
  },
  {
    id: 'fondue-da-serra', n: 'Fondue da Serra', c: 'restaurante', city: 'Urubici', addr: 'Av. Adolfo Konder, 900 · Urubici', ll: [-28.02, -49.6],
    b: [4.5, 4.6, 4.2, 4.5, 3.6], r: 120, w: 3.6, p: 3, pn: 'R$ 120–180 por pessoa',
    d: 'Fondue de queijo serrano e de chocolate com lareira. O jantar clássico de quem dorme na serra.', t: ['Fondue', 'Lareira', 'Jantar'],
    a: 'PBGA', rd: ['asfalto', 4, 'p', 'Centro de Urubici.'], h: 'noite', s: ['restaurant', 2],
  },
  {
    id: 'padaria-colonial-urubici', n: 'Padaria Colonial Urubici', c: 'padaria', city: 'Urubici', addr: 'Rua Felicidade Machado, 50 · Urubici', ll: [-28.01, -49.585],
    b: [4.2, 4.5, 3.8, 4.4, 4.5], r: 56, w: 2.8, p: 1, pn: 'R$ 15–30 por pessoa',
    d: 'Pão de pinhão, cuca de maçã e café forte para quem acorda cedo na serra.', t: ['Pão de pinhão', 'Café da manhã', 'Serra'],
    a: 'PBG', rd: ['asfalto', 4, '', 'Centro de Urubici.'], h: 'padaria', s: ['bakery', 2],
  },
  {
    id: 'corvo-branco', n: 'Serra do Corvo Branco', c: 'estrada', city: 'Grão-Pará → Urubici', addr: 'SC-370 · Grão-Pará até Urubici', ll: [-28.03, -49.45],
    b: [5.0, 4.9, 2.8, 3.6, 5.0], r: 230, w: 4.9, p: 1, pn: 'Gratuito',
    d: 'O corte na rocha mais famoso do estado: paredões de 90 m e curvas fechadas. Parte da subida ainda é de terra.', t: ['Corte na rocha', 'Experientes', 'Terra'],
    a: 'GE', rd: ['misto', 3, 'pc', 'Trecho de terra íngreme; evite com chuva ou moto muito baixa.'], h: 'sempre', s: ['road', 0],
  },
  {
    id: 'cafe-santa-rosa', n: 'Café Agroecológico Santa Rosa', c: 'cafe', city: 'Santa Rosa de Lima', addr: 'Estrada Rio do Meio · Santa Rosa de Lima', ll: [-28.04, -49.13],
    b: [4.5, 4.6, 3.6, 4.4, 4.3], r: 34, w: 3.6, p: 2, pn: 'R$ 30–55 por pessoa',
    d: 'Café orgânico de agricultores familiares, com pão de forno a lenha. Vale pela estrada de vale até lá.', t: ['Orgânico', 'Agricultura familiar', 'Escondido'],
    a: 'PBGE', rd: ['asfalto', 3, 'pc', 'Estradas rurais sinuosas.'], h: 'fds', s: ['cafe', 4], x: 'hidden',
  },
  {
    id: 'campos-gelados', n: 'Mirante dos Campos Gelados', c: 'mirante', city: 'Urupema', addr: 'Estrada do Morro das Torres · Urupema', ll: [-27.95, -49.87],
    b: [4.7, 4.6, 3.0, 4.0, 5.0], r: 47, w: 4.2, p: 1, pn: 'Gratuito',
    d: 'Topo dos campos de altitude na cidade mais fria do Brasil. Geada e neblina garantidas no inverno.', t: ['Geada', 'Altitude', 'Inverno'],
    a: 'PE', rd: ['misto', 3, 'p', 'Asfalto até Urupema, terra até o topo.'], h: 'dia', s: ['overlook', 2],
  },
  {
    id: 'mirante-praia-do-rosa', n: 'Mirante da Praia do Rosa', c: 'mirante', city: 'Imbituba', addr: 'Estrada Geral do Rosa · Imbituba', ll: [-28.13, -48.65],
    b: [4.9, 4.8, 3.6, 4.2, 4.8], r: 160, w: 4.3, p: 1, pn: 'Gratuito',
    d: 'A enseada em forma de concha vista do alto, com baleias-francas ao longe no inverno.', t: ['Enseada', 'Baleias', 'Pôr do sol'],
    a: 'PBGE', rd: ['asfalto', 4, 'pc', 'BR-101 duplicada + estrada litorânea.'], h: 'sempre', s: ['coast', 1],
  },
  {
    id: 'peixaria-garopaba', n: 'Peixaria da Vila', c: 'restaurante', city: 'Garopaba', addr: 'Rua Marquês de Pombal, 200 · Garopaba', ll: [-28.03, -48.62],
    b: [4.5, 4.7, 4.0, 4.3, 3.9], r: 140, w: 3.5, p: 2, pn: 'R$ 70–110 por pessoa',
    d: 'Tainha na brasa e pirão na vila de pescadores de Garopaba. Mesa na areia em dia de sol.', t: ['Tainha', 'Vila histórica', 'Pé na areia'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'BR-101 até Garopaba.'], h: 'almoco', s: ['coast', 3],
  },

  {
    id: 'casarao-rio-fortuna', n: 'Casarão Histórico de Rio Fortuna', c: 'turistico', city: 'Rio Fortuna', addr: 'Rua Principal · Rio Fortuna', ll: [-28.12, -49.11],
    b: [4.2, 4.3, 3.6, 4.4, 4.6], r: 21, w: 3.2, p: 1, pn: 'R$ 10 entrada',
    d: 'Casa de imigrantes alemães transformada em museu, com queijaria ao lado. Parada tranquila no caminho para o Corvo Branco.', t: ['Museu', 'Queijaria', 'No caminho'],
    a: 'PBG', rd: ['asfalto', 4, 'p', 'Estradas rurais pavimentadas.'], h: 'visita', s: ['timber', 4], x: 'hidden',
  },

  /* ---------------- 200–300 km ---------------- */
  {
    id: 'cafe-borda-da-serra', n: 'Café Borda da Serra', c: 'cafe', city: 'Bom Jardim da Serra', addr: 'SC-390, km 34 · Bom Jardim da Serra', ll: [-28.355, -49.63],
    b: [4.8, 4.7, 4.4, 4.5, 4.0], r: 118, w: 4.3, p: 2, pn: 'R$ 35–65 por pessoa',
    d: 'Chocolate quente e torta de maçã serrana no topo do Rio do Rastro, com janelões para o ziguezague lá embaixo.', t: ['Topo da serra', 'Chocolate quente', 'Vista'],
    a: 'PBGEA', rd: ['asfalto', 4, 'pc', 'No alto da SC-390; neblina frequente.'], h: 'cafe', s: ['cafe', 2],
  },
  {
    id: 'campos-de-cima', n: 'Cachoeira dos Campos de Cima', c: 'cachoeira', city: 'São Joaquim', addr: 'Estrada Campos de Cima · São Joaquim', ll: [-28.25, -49.85],
    b: [4.7, 4.6, 3.0, 3.8, 4.7], r: 43, w: 4.1, p: 1, pn: 'R$ 15 entrada',
    d: 'Queda larga no meio dos campos de altitude, cercada de araucárias. Água gelada até no verão.', t: ['Campos de altitude', 'Araucárias', 'Terra'],
    a: 'PE', rd: ['misto', 3, 'p', '9 km de terra a partir da SC-110.'], h: 'dia', s: ['waterfall', 2],
  },
  {
    id: 'padaria-do-farol', n: 'Padaria do Farol', c: 'padaria', city: 'Laguna', addr: 'Rua Raulino Horn, 90 · Centro Histórico, Laguna', ll: [-28.483, -48.78],
    b: [4.1, 4.4, 3.6, 4.2, 4.5], r: 52, w: 2.4, p: 1, pn: 'R$ 12–28 por pessoa',
    d: 'Sonho de creme e café na praça do centro histórico. Para o café da manhã de quem dormiu em Laguna.', t: ['Centro histórico', 'Sonho', 'Café da manhã'],
    a: 'B', rd: ['asfalto', 4, '', 'Ruas de pedra no centro histórico.'], h: 'padaria', s: ['bakery', 3],
  },
  {
    id: 'rio-do-rastro', n: 'Estrada Serra do Rio do Rastro', c: 'estrada', city: 'Lauro Müller → Bom Jardim', addr: 'SC-390 · Lauro Müller até Bom Jardim da Serra', ll: [-28.38, -49.52],
    b: [5.0, 5.0, 3.6, 3.8, 5.0], r: 520, w: 5.0, p: 1, pn: 'Gratuito',
    d: 'O ziguezague de asfalto mais fotografado do país, com 284 curvas em 25 km e paredões ao lado. Vale a viagem só por ela.', t: ['284 curvas', 'Imperdível', 'Neblina'],
    a: 'PGE', rd: ['asfalto', 4, 'pc', 'Curvas fechadíssimas, neblina e ciclistas; respeite o limite.'], h: 'sempre', s: ['road', 2],
  },
  {
    id: 'pe-da-serra', n: 'Restaurante Pé da Serra', c: 'restaurante', city: 'Lauro Müller', addr: 'SC-390, km 3 · Lauro Müller', ll: [-28.39, -49.4],
    b: [4.2, 4.4, 4.1, 4.2, 4.3], r: 160, w: 3.1, p: 2, pn: 'R$ 45–70 por pessoa',
    d: 'Almoço farto no início da subida do Rio do Rastro, com vista para os paredões. Pátio cheio de motos aos sábados.', t: ['Pátio para motos', 'Vista da serra', 'Sábado'],
    a: 'PBGA', rd: ['asfalto', 4, 'p', 'SC-390 bem conservada.'], h: 'almoco', s: ['restaurant', 3],
  },
  {
    id: 'canion-das-gralhas', n: 'Cânion das Gralhas', c: 'mirante', city: 'Bom Jardim da Serra', addr: 'Estrada dos Cânions · Bom Jardim da Serra', ll: [-28.4, -49.75],
    b: [4.9, 4.9, 2.8, 3.8, 4.8], r: 66, w: 4.6, p: 1, pn: 'R$ 20 entrada',
    d: 'Borda de cânion longe da multidão, com trilha curta pelos campos. Só se chega por 14 km de terra.', t: ['Cânion', 'Terra', 'Escondido'],
    a: 'PE', rd: ['terra', 3, 'p', '14 km de terra; com chuva vira barro.'], h: 'dia', s: ['overlook', 2], x: 'hidden',
  },
  {
    id: 'vinicola-coxilha-rica', n: 'Vinícola Coxilha Rica', c: 'outros', city: 'São Joaquim', addr: 'Estrada Coxilha Rica · São Joaquim', ll: [-28.29, -49.93],
    b: [4.7, 4.7, 4.4, 4.5, 3.8], r: 75, w: 3.9, p: 3, pn: 'Visita R$ 90 com degustação',
    d: 'Vinhos de altitude e visita aos parreirais. Degustação para a garupa — e garrafas para o alforje.', t: ['Vinho de altitude', 'Parreirais', 'Garupa'],
    a: 'PBGEA', rd: ['misto', 3, 'p', 'Estrada de terra boa nos últimos 6 km.'], h: 'visita', s: ['village', 2],
  },
  {
    id: 'centro-serrano-lages', n: 'Centro Serrano de Lages', c: 'turistico', city: 'Lages', addr: 'Praça João Costa · Lages', ll: [-27.815, -50.326],
    b: [4.1, 4.2, 4.2, 4.2, 4.4], r: 54, w: 2.9, p: 1, pn: 'Gratuito',
    d: 'Catedral, mercado público e casarões do ciclo do gado. Boa parada de viagem, não um destino em si.', t: ['Catedral', 'Mercado', 'Parada de viagem'],
    a: 'PBG', rd: ['asfalto', 4, '', 'BR-282 até o centro.'], h: 'visita', s: ['village', 0],
  },
  {
    id: 'molhes-laguna', n: 'Molhes da Barra de Laguna', c: 'turistico', city: 'Laguna', addr: 'Av. dos Molhes · Laguna', ll: [-28.49, -48.77],
    b: [4.6, 4.5, 3.8, 4.2, 4.6], r: 140, w: 3.8, p: 1, pn: 'Gratuito',
    d: 'Pescadores e botos trabalhando juntos na barra, farol e centro histórico colonial. Combine com a serra do Rio do Rastro.', t: ['Botos', 'Farol', 'Centro histórico'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'BR-101 duplicada.'], h: 'sempre', s: ['coast', 0],
  },
  {
    id: 'vinhos-urussanga', n: 'Rota dos Vinhos de Urussanga', c: 'outros', city: 'Urussanga', addr: 'Estrada Rio Maior · Urussanga', ll: [-28.52, -49.32],
    b: [4.4, 4.5, 4.0, 4.4, 4.2], r: 60, w: 3.7, p: 2, pn: 'Degustações R$ 30–60',
    d: 'Cantinas de famílias vênetas com vinho goethe, salame e queijo. Estradas rurais boas para rodar devagar.', t: ['Vinho goethe', 'Cantinas', 'Garupa'],
    a: 'PBGE', rd: ['asfalto', 4, 'pi', 'Estradas rurais pavimentadas.'], h: 'visita', s: ['village', 1],
  },
  {
    id: 'cantina-nova-veneza', n: 'Cantina Nova Veneza', c: 'restaurante', city: 'Nova Veneza', addr: 'Praça Humberto Bortoluzzi · Nova Veneza', ll: [-28.64, -49.5],
    b: [4.3, 4.5, 4.2, 4.4, 4.0], r: 90, w: 3.0, p: 2, pn: 'R$ 60–90 por pessoa',
    d: 'Massas e polenta na praça com gôndola veneziana. Boa para fechar uma volta pelo sul.', t: ['Massas', 'Praça', 'Italiana'],
    a: 'PBGA', rd: ['asfalto', 4, '', 'Acesso por Criciúma.'], h: 'almoco', s: ['restaurant', 1],
  },
  {
    id: 'pomar-fraiburgo', n: 'Pomar das Maçãs', c: 'outros', city: 'Fraiburgo', addr: 'Rodovia SC-355 · Fraiburgo', ll: [-27.02, -50.92],
    b: [4.3, 4.4, 4.0, 4.4, 4.2], r: 40, w: 3.4, p: 2, pn: 'Colheita R$ 25',
    d: 'Colheita de maçã na safra (fev–abr), suco na hora e loja de produtos. Parte de uma viagem pelo meio-oeste.', t: ['Colheita', 'Safra', 'Meio-oeste'],
    a: 'PBGE', rd: ['asfalto', 4, 'p', 'Estradas longas e vazias.'], h: 'visita', s: ['village', 4],
  },
  {
    id: 'casa-do-vinho-videira', n: 'Casa do Vinho de Videira', c: 'turistico', city: 'Videira', addr: 'Rua Padre Anchieta · Videira', ll: [-27.0, -51.15],
    b: [4.2, 4.3, 4.0, 4.4, 4.2], r: 28, w: 3.2, p: 1, pn: 'R$ 15 entrada',
    d: 'Museu da imigração italiana e do vinho, com degustação no fim. Combina com Treze Tílias no mesmo fim de semana.', t: ['Museu', 'Imigração', 'Fim de semana'],
    a: 'PBG', rd: ['asfalto', 4, 'p', 'SC-135 tranquila.'], h: 'visita', s: ['timber', 0],
  },
  {
    id: 'erva-mate-canoinhas', n: 'Parque da Erva-Mate', c: 'turistico', city: 'Canoinhas', addr: 'Rodovia BR-280 · Canoinhas', ll: [-26.18, -50.39],
    b: [4.0, 4.0, 3.6, 4.2, 4.6], r: 18, w: 3.0, p: 1, pn: 'Gratuito',
    d: 'Ervais centenários e um pequeno museu do ciclo da erva-mate. Tranquilo e pouco visitado.', t: ['Erva-mate', 'Museu', 'Escondido'],
    a: 'PBE', rd: ['asfalto', 3, 'p', 'BR-280 com longas retas.'], h: 'visita', s: ['village', 4], x: 'hidden',
  },

  /* ---------------- 300+ km ---------------- */
  {
    id: 'cafe-tirol', n: 'Café Tirol', c: 'cafe', city: 'Treze Tílias', addr: 'Rua Leopoldo Glatz · Treze Tílias', ll: [-27.0, -51.405],
    b: [4.6, 4.7, 4.2, 4.7, 4.0], r: 30, w: 3.9, p: 2, pn: 'R$ 35–60 por pessoa',
    d: 'Apfelstrudel e café vienense em casa de madeira entalhada. Doce de verdade depois de 300 km.', t: ['Apfelstrudel', 'Arquitetura tirolesa', 'Viagem'],
    a: 'PBGEA', rd: ['asfalto', 4, 'p', 'SC-135 tranquila.'], h: 'cafe', s: ['timber', 2],
  },
  {
    id: 'mirante-rio-do-peixe', n: 'Mirante do Rio do Peixe', c: 'mirante', city: 'Joaçaba', addr: 'Estrada do Mirante · Joaçaba', ll: [-27.17, -51.5],
    b: [4.4, 4.3, 3.2, 4.2, 4.8], r: 24, w: 3.5, p: 1, pn: 'Gratuito',
    d: 'Vista do vale do Rio do Peixe com Joaçaba e Herval d’Oeste lado a lado. Fecha bem um roteiro pelo meio-oeste.', t: ['Vale', 'Meio-oeste', 'Pôr do sol'],
    a: 'PE', rd: ['asfalto', 3, 'pc', 'Subida curta e íngreme.'], h: 'dia', s: ['overlook', 3],
  },
]

function toDestination(r: Row, i: number): Destination {
  const [e, q, s, sg, c] = r.b
  const [surface, quality, f, note] = r.rd
  return {
    id: r.id,
    name: r.n,
    category: r.c,
    city: r.city,
    address: r.addr,
    lat: r.ll[0],
    lng: r.ll[1],
    breakdown: { experiencia: e, qualidade: q, estrutura: s, seguranca: sg, custo: c },
    reviewCount: r.r,
    rideWorth: r.w,
    worthVotes: Math.max(1, Math.round(r.r * 0.86)),
    price: r.p,
    priceNote: r.pn,
    description: r.d,
    tags: r.t,
    amenities: {
      motoParking: r.a.includes('P'),
      bathroom: r.a.includes('B'),
      pillion: r.a.includes('G'),
      outdoor: r.a.includes('E'),
      rest: r.a.includes('A'),
    },
    road: { surface, quality, scenic: f.includes('p'), curves: f.includes('c'), beginner: f.includes('i') || (surface === 'asfalto' && quality >= 4 && !f.includes('c')), note },
    hours: H[r.h],
    scenic: f.includes('p'),
    hidden: r.x === 'hidden' || undefined,
    isNew: r.x === 'new' || undefined,
    scene: { variant: r.s[0], palette: r.s[1], seed: 600 + i * 37 },
  }
}

export const MORE_DESTINATIONS: Destination[] = ROWS.map(toDestination)
