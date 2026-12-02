import { useMemo, useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import HeartIcon from '../../components/common/HeartIcon.jsx';
import Icon from '../../components/common/Icon.jsx';
import Loading from '../../components/common/Loading.jsx';
import AddContentModal from '../../components/catalog/AddContentModal.jsx';
import CatalogToolbar from '../../components/catalog/CatalogToolbar.jsx';
import ContentCard from '../../components/catalog/ContentCard.jsx';
import ContentDetailModal from '../../components/catalog/ContentDetailModal.jsx';
import TimelineView from '../../components/catalog/TimelineView.jsx';
import SortableContentList from '../../components/catalog/SortableContentList.jsx';
import { getCategoryBySlug } from '../../config/categories.js';
import { useCategoryContents } from '../../hooks/useCategoryContents.js';
import { useProfile } from '../../hooks/useProfile.js';
import { applyFilters, DEFAULT_FILTERS, getCategoryStats } from '../../utils/catalogFilters.js';

// Página de uma categoria. A seção aberta fica no endereço (?secao=avaliados),
// então F5 e o botão "voltar" do navegador funcionam direito.
export default function CategoryPage() {
  const { slug } = useParams();
  const category = getCategoryBySlug(slug);

  if (!category) return <Navigate to="/" replace />;
  // "key" reinicia filtros e lista ao trocar de categoria
  return <CategoryView key={category.slug} category={category} />;
}

function CategoryView({ category }) {
  const { profile } = useProfile();
  const timeZone = profile?.timezone ?? 'America/Sao_Paulo';
  const {
    items,
    loading,
    error,
    reload,
    addItem,
    replaceItem,
    toggleConsumed,
    toggleFavorite,
    removeItem,
    reorderQueue,
  } = useCategoryContents(category.slug);

  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [actionError, setActionError] = useState('');
  async function handleReorder(next) {
    setActionError('');
    const positions = new Map(next.map((item, index) => [item.id, index]));
    // A fila é uma lista só por categoria; incluir a ordem visível e manter os demais itens depois dela.
    const ids = [...next.map((item) => item.id), ...items.filter((item) => item.status === 'para_consumir' && !positions.has(item.id)).map((item) => item.id)];
    const result = await reorderQueue(category.slug, ids);
    if (!result.ok) setActionError(result.message);
  }

  // "Avaliados" é sempre a primeira seção
  const sections = [
    {
      id: 'avaliados',
      label: 'Avaliados',
      icon: 'star',
      filter: (item) => item.status === 'avaliado',
      emptyTitle: 'Nada avaliado ainda',
      emptyText: `O que você avaliar em ${category.name}, com nota e review, aparecerá aqui.`,
    },
    {
      id: 'lista',
      label: category.futureTitle,
      icon: 'clock',
      filter: (item) => item.status !== 'avaliado',
      emptyTitle: 'Sua lista está vazia',
      emptyText: `Guarde aqui o que você quer ${category.futureVerb} mais tarde.`,
    },
    {
      id: 'todos',
      label: 'Todos os conteúdos',
      icon: 'list',
      filter: () => true,
      emptyTitle: 'Nenhum conteúdo cadastrado',
      emptyText: `Tudo o que você adicionar em ${category.name} aparecerá aqui.`,
    },
    {
      id: 'favoritos',
      label: 'Favoritos',
      icon: 'heart',
      filter: (item) => Boolean(item.isFavorite),
      emptyTitle: 'Nenhum favorito ainda',
      emptyText: `Marque o coração nas suas obras favoritas de ${category.name} para vê-las aqui.`,
    },
    {
      id: 'datas',
      label: 'Por data',
      icon: 'calendar',
      filter: () => true,
      emptyTitle: 'Nada por aqui ainda',
      emptyText: `As obras de ${category.name} aparecerão organizadas por ano e mês de adição.`,
    },
  ];

  const requested = searchParams.get('secao');
  const active = sections.find((section) => section.id === requested) ?? sections[0];

  const stats = useMemo(() => getCategoryStats(items), [items]);
  const sectionItems = useMemo(() => items.filter(active.filter), [items, active]);
  const visibleItems = useMemo(() => applyFilters(sectionItems, filters), [sectionItems, filters]);
  const noFilters = !filters.search.trim() && !filters.type && !filters.favoritesOnly;
  const reorderEnabled =
    active.id === 'lista' &&
    noFilters &&
    filters.sortBy === 'manual' &&
    visibleItems.every((item) => item.status === 'para_consumir');
  const favoritesCount = useMemo(
    () => sectionItems.filter((item) => item.isFavorite).length,
    [sectionItems]
  );
  const types = useMemo(
    () => [...new Set(items.map((item) => item.contentType).filter(Boolean))].sort(),
    [items]
  );

  // A obra aberta é sempre lida da lista, então reflete as alterações na hora
  const selected = items.find((item) => item.id === selectedId) ?? null;

  async function handleToggle(item) {
    setActionError('');
    const result = await toggleConsumed(item);
    if (!result.ok) setActionError(result.message);
  }

  async function handleToggleFavorite(item) {
    setActionError('');
    const result = await toggleFavorite(item);
    if (!result.ok) setActionError(result.message);
  }

  async function handleRemove(item) {
    const extra = item.review ? ' Sua nota e sua review também serão apagadas.' : '';
    if (!window.confirm(`Remover "${item.title}" do catálogo?${extra}`)) return;
    setActionError('');
    const result = await removeItem(item);
    if (!result.ok) setActionError(result.message);
  }

  return (
    <div className="main-content">
      <header className="page-header page-header-row cat-header">
        <div>
          <h1>{category.name}</h1>
          <p>{category.description}</p>
        </div>
        <button type="button" className="btn btn-primary cat-add-btn" onClick={() => setModalOpen(true)}>
          <Icon name="plus" size={18} />
          {category.addLabel ?? 'Adicionar'}
        </button>
      </header>

      {!loading && !error && (
        <section className="cat-stats" aria-label={`Resumo de ${category.name}`}>
          <div className="cat-stat-card">
            <span className="cat-stat-icon cat-stat-icon-neutral" aria-hidden="true">
              <Icon name={category.icon} size={20} />
            </span>
            <div className="cat-stat-body">
              <span className="cat-stat-label">Total Salvo</span>
              <strong className="cat-stat-value">{stats.total}</strong>
            </div>
          </div>

          <div className="cat-stat-card">
            <span className="cat-stat-icon cat-stat-icon-accent" aria-hidden="true">
              <Icon name="eye" size={20} />
            </span>
            <div className="cat-stat-body">
              <span className="cat-stat-label">Avaliados</span>
              <strong className="cat-stat-value cat-stat-accent">{stats.rated}</strong>
            </div>
          </div>

          <div className="cat-stat-card">
            <span className="cat-stat-icon cat-stat-icon-info" aria-hidden="true">
              <Icon name="bookmark" size={20} />
            </span>
            <div className="cat-stat-body">
              <span className="cat-stat-label">{category.futureShort}</span>
              <strong className="cat-stat-value cat-stat-info">{stats.queued}</strong>
            </div>
          </div>

          <div className="cat-stat-card">
            <span className="cat-stat-icon cat-stat-icon-amber" aria-hidden="true">
              <Icon name="star" size={20} filled />
            </span>
            <div className="cat-stat-body">
              <span className="cat-stat-label">Nota Média</span>
              <strong className="cat-stat-value cat-stat-amber">
                {stats.average !== null ? (
                  <>
                    {stats.average.toFixed(1)} <small>/ 10</small>
                  </>
                ) : (
                  '—'
                )}
              </strong>
            </div>
          </div>
        </section>
      )}

      <div className="cat-tabs" role="tablist" aria-label={`Seções de ${category.name}`}>
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            role="tab"
            id={`tab-${section.id}`}
            aria-selected={section.id === active.id}
            aria-controls="tabpanel"
            className={section.id === active.id ? 'cat-tab cat-tab-active' : 'cat-tab'}
            onClick={() => setSearchParams({ secao: section.id }, { replace: true })}
          >
            {section.icon === 'heart' ? (
              <HeartIcon filled={section.id === active.id} size={16} />
            ) : (
              <Icon name={section.icon} size={16} />
            )}
            <span>{section.label}</span>
            {!loading && <span className="cat-tab-count">{items.filter(section.filter).length}</span>}
          </button>
        ))}
      </div>

      <section
        id="tabpanel"
        role="tabpanel"
        aria-labelledby={`tab-${active.id}`}
        key={active.id}
        className="tab-panel"
      >
        {actionError && <Alert type="error">{actionError}</Alert>}

        {loading && <Loading label="Carregando catálogo…" />}

        {!loading && error && (
          <Alert type="error">
            {error}{' '}
            <button type="button" className="link-button" onClick={reload}>
              Tentar novamente
            </button>
          </Alert>
        )}

        {!loading && !error && sectionItems.length === 0 && (
          <div className="empty-state">
            {active.icon === 'heart' ? (
              <HeartIcon size={36} />
            ) : (
              <Icon name={active.icon} size={36} />
            )}
            <h2>{active.emptyTitle}</h2>
            <p>{active.emptyText}</p>
            {active.id !== 'favoritos' && (
              <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
                <Icon name="plus" size={18} />
                {category.addLabel ?? 'Adicionar'}
              </button>
            )}
          </div>
        )}

        {!loading && !error && sectionItems.length > 0 && active.id === 'datas' && (
          <TimelineView
            items={sectionItems}
            timeZone={timeZone}
            onOpen={(item) => setSelectedId(item.id)}
          />
        )}

        {!loading && !error && sectionItems.length > 0 && active.id !== 'datas' && (
          <>
            <CatalogToolbar
              filters={filters}
              onChange={setFilters}
              types={types}
              favoritesCount={favoritesCount}
              showFavoritesFilter={active.id !== 'favoritos'}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />

            {visibleItems.length === 0 ? (
              <p className="muted">
                {filters.favoritesOnly && favoritesCount === 0
                  ? 'Nenhum favorito aqui ainda. Use o coração nas obras para marcá-las.'
                  : 'Nenhum resultado para os filtros escolhidos.'}
              </p>
            ) : (
              <div className={viewMode === 'list' ? 'media-list' : 'media-grid'}>
                {reorderEnabled ? <SortableContentList items={visibleItems} onReorder={handleReorder} strategy={viewMode === 'grid' ? 'grid' : 'vertical'} renderItem={(item) => <ContentCard
                    key={item.id}
                    item={item}
                    timeZone={timeZone}
                    viewMode={viewMode}
                    showCheckbox={active.id === 'lista'}
                    showStatus={active.id === 'todos' || active.id === 'favoritos'}
                    showReview={active.id === 'avaliados'}
                    onOpen={(entry) => setSelectedId(entry.id)}
                    onToggle={handleToggle}
                    onToggleFavorite={handleToggleFavorite}
                    onRemove={handleRemove}
                  />} /> : visibleItems.map((item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    timeZone={timeZone}
                    viewMode={viewMode}
                    showCheckbox={active.id === 'lista'}
                    showStatus={active.id === 'todos' || active.id === 'favoritos'}
                    showReview={active.id === 'avaliados'}
                    onOpen={(entry) => setSelectedId(entry.id)}
                    onToggle={handleToggle}
                    onToggleFavorite={handleToggleFavorite}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {modalOpen && (
        <AddContentModal
          category={category}
          existingItems={items}
          defaultDestination={active.id === 'avaliados' ? 'avaliado' : 'lista'}
          onClose={() => setModalOpen(false)}
          onCreated={addItem}
        />
      )}

      {selected && (
        <ContentDetailModal
          key={selected.id}
          item={selected}
          timeZone={timeZone}
          onClose={() => setSelectedId(null)}
          onChanged={replaceItem}
          onToggleConsumed={toggleConsumed}
          onToggleFavorite={toggleFavorite}
          onRemove={removeItem}
        />
      )}
    </div>
  );
}
