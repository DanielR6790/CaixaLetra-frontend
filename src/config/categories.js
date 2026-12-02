// CATEGORIAS DO CATÁLOGO.
// O "slug" precisa ser igual ao da tabela "categories" do banco de dados.
// Para mudar nomes e textos do site, edite aqui.
export const categories = [
  {
    slug: 'filmes',
    name: 'Filmes',
    addLabel: 'Adicionar Filme',
    icon: 'film',
    description: 'Os filmes que você assistiu, avaliou e os que ainda planeja ver.',
    futureTitle: 'Lista para assistir',
    futureShort: 'Quero Ver',
    futureVerb: 'assistir',
  },
  {
    slug: 'series',
    name: 'Séries',
    addLabel: 'Adicionar Série',
    icon: 'tv',
    description: 'Acompanhe, avalie e organize suas séries.',
    futureTitle: 'Lista para assistir',
    futureShort: 'Quero Ver',
    futureVerb: 'assistir',
  },
  {
    slug: 'animes',
    name: 'Animes',
    addLabel: 'Adicionar Anime',
    icon: 'sparkles',
    description: 'Seu histórico e sua lista de animes.',
    futureTitle: 'Lista para assistir',
    futureShort: 'Quero Ver',
    futureVerb: 'assistir',
  },
  {
    slug: 'jogos',
    name: 'Jogos',
    addLabel: 'Adicionar Jogo',
    icon: 'gamepad',
    description: 'Os jogos que você zerou e os que estão na fila.',
    futureTitle: 'Lista para jogar',
    futureShort: 'Quero Jogar',
    futureVerb: 'jogar',
  },
  {
    slug: 'outros',
    name: 'Outros',
    addLabel: 'Adicionar Obra',
    icon: 'grid',
    description: 'Livros, quadrinhos e qualquer outra mídia.',
    futureTitle: 'Lista para consumir',
    futureShort: 'Quero Consumir',
    futureVerb: 'consumir',
  },
];

export const getCategoryBySlug = (slug) => categories.find((item) => item.slug === slug) ?? null;
