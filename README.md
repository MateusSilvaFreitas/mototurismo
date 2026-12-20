# Mototurismo — Vale a pilotagem?

Protótipo **front-end** de um app para motociclistas descobrirem cafés, restaurantes, mirantes, cachoeiras e estradas que realmente valem a viagem de moto. Sem backend, sem API, sem chave de mapa: tudo roda no navegador com dados fictícios e estado local.

## Como rodar

Requisitos: Node 20+.

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (normalmente http://localhost:5173). Para gerar a versão de produção: `npm run build` e `npm run preview`.

## Publicação no GitHub Pages

Cada push na branch `main` gera o build e publica a pasta `dist` na branch `gh-pages` (workflow `.github/workflows/deploy.yml`). Em **Settings → Pages**, use **Deploy from a branch**, branch **gh-pages**, pasta **/ (root)**. O site fica em https://mateussilvafreitas.github.io/mototurismo/.

## O que tem no protótipo

| Área | O que dá para fazer |
| --- | --- |
| **Explorar** | Mapa estilizado (dark) com pan/zoom, pinos por categoria e nota, sua localização simulada em Blumenau, anéis de distância, busca, alternância mapa/lista, carrossel de cards sincronizado com o mapa |
| **Filtro de distância** | Faixas prontas (até 25, 25–50, 50–100, 100–150, 150–200, 200–300 km) ou intervalo personalizado com mínimo e máximo. O mapa se enquadra na faixa e o ranking muda na hora |
| **Filtros** | Categoria, experiência, estrutura, estrada, preço, aberto agora (simulado), garupa, solo, paisagem; ordenação |
| **Detalhes** | Nota em pneus, composição da nota (30/25/15/15/15), conta-giros "Vale a pilotagem?", indicadores para motociclistas, estrada, horários, mapa, fotos da comunidade, avaliações |
| **Avaliar** | 4 passos com cronômetro (meta de 30 s); a nota do destino é recalculada na hora |
| **Descobrir** | Feed com seções (imperdíveis perto, cafés que valem a viagem, escondidos, passeio de domingo…) |
| **Passeios** | Montar roteiro, reordenar (setas ou arrastar no desktop), remover, ida e volta, distâncias por trecho, mapa do roteiro, salvar |
| **Rotas prontas** | 14 roteiros curados (meio dia, dia inteiro, fim de semana, 3 dias), filtráveis por duração, nível e terra; um toque carrega a rota no seu passeio |
| **Sugestão** | "O que você quer fazer hoje?" gera combinações de 1–3 paradas que cabem na distância e nas preferências |
| **Cadastro** | Novo destino com categoria, ponto no mapa, fotos (redimensionadas e guardadas localmente), tags e preço |
| **Favoritos e Perfil** | Lista com filtros, estatísticas, conquistas com progresso |

Favoritos, passeios, avaliações, destinos cadastrados e filtros ficam no `localStorage`. No Perfil há um botão para restaurar os dados demonstrativos.

## Conceitos do produto

- **Pneus (0–5)**: qualidade do lugar. Componente `TireRating`/`Tire` em `src/components/Tire.tsx`.
- **Vale a pilotagem? (1–5)**: quanto esforço vale a pena fazer para chegar lá. Componentes em `src/components/RideWorth.tsx`.
- **Ranking contextual** (`src/lib/ranking.ts`): combina nota, "vale a pilotagem", encaixe na faixa de distância escolhida, se o lugar justifica a distância até ele e quantidade de avaliações. Em "até 25 km" lidera a Estrada Velha do Testo Alto (4,2 pneus, 14 km); em "150–200 km", o Café Neblina (4,8 pneus, 176 km). A Padaria Bergland (boa nota, mas "não vale o desvio") aparece com o aviso "talvez não justifique 64 km".

## Estrutura

```
src/
  data/        destinos fictícios (116, em SC: destinations.ts + more-destinations.ts), rotas prontas (routes.ts), tipos, avaliações de exemplo
  lib/         store (Context + localStorage), ranking, geo/projeção, sugestão de passeio
  components/  pneus, vale a pilotagem, mapa, cenas ilustradas, cards, sheet
  screens/     Explorar, Descobrir, Passeios, Favoritos, Perfil, Detalhes, Avaliar, Cadastro, Filtros, Sugestão
```

## Observações

- Todos os destinos, avaliações e pessoas são **fictícios**. Cidades de Santa Catarina são só contexto.
- As "fotos" são ilustrações vetoriais geradas por código (paisagem em camadas, araucárias, estrada, moto), para o protótipo funcionar offline e sem direitos de imagem. Fotos enviadas pelo usuário aparecem no lugar delas.
- Distâncias rodoviárias são estimadas (linha reta × 1,32) e o mapa é uma representação estilizada da região, não um mapa real.
- Fontes: Barlow e Barlow Condensed (Google Fonts). Sem internet, o app usa a fonte do sistema.
