import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Icon from '../../components/common/Icon.jsx';
import Loading from '../../components/common/Loading.jsx';
import { createList, getList } from '../../services/listService.js';
import { useLists } from '../../hooks/useLists.js';
import '../../styles/collections.css';

const SORT_OPTIONS = [
  { value: 'custom', label: 'Minha ordem' },
  { value: 'recent', label: 'Mais recentes' },
  { value: 'rating', label: 'Maior nota média' },
  { value: 'count', label: 'Mais obras' },
];

// Média apenas das obras avaliadas; coleções sem notas ficam sem média.
function getAverage(items = []) {
  const ratings = items
    .map((entry) => entry.content?.review?.rating)
    .filter((rating) => typeof rating === 'number');

  return ratings.length
    ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
    : null;
}

export default function ListsPage() {
  const { lists, loading, error, reload } = useLists();
  const [collections, setCollections] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('custom');
  const [sortDirection, setSortDirection] = useState('asc');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [creating, setCreating] = useState(false);

  // A listagem resumida informa contagens. Buscamos os itens para as capas e médias.
  useEffect(() => {
    let active = true;

    async function loadDetails() {
      if (!lists.length) {
        setCollections([]);
        setDetailsLoading(false);
        return;
      }

      setDetailsLoading(true);
      const results = await Promise.allSettled(lists.map((list) => getList(list.id)));
      if (!active) return;

      setCollections(results.map((result, index) => {
        const detail = result.status === 'fulfilled' ? result.value.list : null;
        const items = detail?.items ?? [];
        return {
          ...lists[index],
          items,
          average: getAverage(items),
          detailsError: result.status === 'rejected',
        };
      }));
      setDetailsLoading(false);
    }

    loadDetails();
    return () => { active = false; };
  }, [lists]);

  const visibleCollections = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
    const filtered = collections.filter((collection) =>
      collection.name.toLocaleLowerCase('pt-BR').includes(normalizedQuery)
    );

    if (sortBy === 'custom') {
      return sortDirection === 'asc' ? filtered : filtered.reverse();
    }

    const direction = sortDirection === 'asc' ? 1 : -1;
    return filtered.sort((first, second) => {
      if (sortBy === 'recent') return direction * (new Date(first.updatedAt) - new Date(second.updatedAt));
      if (sortBy === 'rating') return direction * ((first.average ?? -1) - (second.average ?? -1));
      if (sortBy === 'count') return direction * (first.itemCount - second.itemCount);
      return 0;
    });
  }, [collections, query, sortBy, sortDirection]);

  const totalItems = lists.reduce((total, collection) => total + collection.itemCount, 0);

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    setCreating(true);
    try {
      await createList(name.trim());
      setName('');
      setShowCreateForm(false);
      await reload();
    } catch (createError) {
      setMessage(createError.message);
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="main-content collections-page">
      <header className="collections-heading">
        <div>
          <p className="collections-eyebrow"><Icon name="layers" size={16} /> Organização personalizada</p>
          <h1>Coleções</h1>
          <p className="collections-intro">Agrupe obras por temas, franquias, maratonas ou recomendações pessoais.</p>
        </div>
        <button className="btn btn-primary collections-create-button" type="button" onClick={() => setShowCreateForm((shown) => !shown)}>
          <Icon name="plus" size={18} /> Criar Coleção
        </button>
      </header>

      <section className="collections-stats" aria-label="Resumo das coleções">
        <article className="collections-stat">
          <span className="collections-stat-icon"><Icon name="layers" /></span>
          <span><small>Total de Coleções</small><strong>{lists.length}</strong></span>
        </article>
        <article className="collections-stat">
          <span className="collections-stat-icon"><Icon name="grid" /></span>
          <span><small>Total de Obras Agrupadas</small><strong>{totalItems}</strong></span>
        </article>
      </section>

      {showCreateForm && (
        <form className="collections-create-form" onSubmit={submit}>
          <input
            className="text-field"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            placeholder="Nome da coleção"
            aria-label="Nome da coleção"
            required
            autoFocus
          />
          <button className="btn btn-primary" type="submit" disabled={creating}>
            {creating ? 'Criando…' : 'Criar'}
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setShowCreateForm(false)}>Cancelar</button>
        </form>
      )}

      {(error || message) && <Alert type="error">{error || message}</Alert>}

      <div className="collections-toolbar">
        <label className="collections-search">
          <Icon name="search" size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar coleções…" aria-label="Pesquisar coleções por nome" />
        </label>
        <label className="collections-sort-label" htmlFor="collections-sort">Ordenar</label>
        <div className="cat-sort-group">
          <select
            id="collections-sort"
            className="collections-sort"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value);
              setSortDirection(event.target.value === 'custom' ? 'asc' : 'desc');
            }}
          >
            {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button
            className="cat-dir-btn"
            type="button"
            onClick={() => setSortDirection((current) => current === 'asc' ? 'desc' : 'asc')}
            aria-label={sortDirection === 'asc' ? 'Ordem crescente (inverter)' : 'Ordem decrescente (inverter)'}
            title={sortDirection === 'asc' ? 'Ordem crescente (clique para inverter)' : 'Ordem decrescente (clique para inverter)'}
          >
            <Icon name="sortArrows" size={16} />
            <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
          </button>
        </div>
      </div>

      {(loading || detailsLoading) && <Loading label="Carregando coleções…" />}
      {!loading && !error && !lists.length && (
        <div className="collections-empty">
          <Icon name="layers" size={36} />
          <h2>Nenhuma coleção ainda</h2>
          <p>Crie sua primeira coleção para organizar suas obras favoritas por tema.</p>
          <button className="btn btn-primary" type="button" onClick={() => setShowCreateForm(true)}>
            <Icon name="plus" size={18} /> Criar Coleção
          </button>
        </div>
      )}
      {!loading && !detailsLoading && lists.length > 0 && visibleCollections.length === 0 && (
        <p className="muted collections-no-results">Nenhuma coleção corresponde à busca.</p>
      )}

      {!loading && !detailsLoading && visibleCollections.length > 0 && (
        <div className="collections-grid">
          {visibleCollections.map((collection) => {
            const covers = collection.items
              .map((entry) => entry.content)
              .filter((content) => content?.coverUrl)
              .slice(0, 4);

            return (
              <Link className="collection-card" to={`/listas/${collection.id}`} key={collection.id}>
                <div className={`collection-card-visual collection-card-visual-${covers.length}`}>
                  <div className={`collection-cover-fan collection-cover-fan-${covers.length}`} aria-hidden="true">
                    {covers.length ? covers.map((content, index) => (
                      <img key={content.id} src={content.coverUrl} alt="" style={{ '--fan-index': index, '--fan-total': covers.length }} loading="lazy" />
                    )) : <span className="collection-cover-empty"><Icon name="image" size={30} /></span>}
                  </div>
                  <span className="media-rating-badge collection-card-badge">
                    <Icon name="star" size={12} filled />
                    {collection.average === null ? 'Sem nota' : `${collection.average.toFixed(1)}/10`}
                  </span>
                </div>
                <div className="collection-card-info">
                  <small>Atualizada {new Date(collection.updatedAt).toLocaleDateString('pt-BR')}</small>
                  <h2>{collection.name}</h2>
                  <p>{collection.itemCount} {collection.itemCount === 1 ? 'obra agrupada' : 'obras agrupadas'}</p>
                  <div className="collection-card-footer">
                    <span>{collection.average === null ? 'Sem obras avaliadas' : `Nota média: ★ ${collection.average.toFixed(1)} / 10`}</span>
                    <span aria-label={`${collection.itemCount} obras`}>{collection.itemCount}</span>
                  </div>
                  {collection.detailsError && <span className="collection-detail-note">Não foi possível carregar as capas.</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
