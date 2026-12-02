import Icon from '../common/Icon.jsx';
import { SORT_OPTIONS, DEFAULT_DIRECTION } from '../../utils/catalogFilters.js';
import FavoritesToggle from './FavoritesToggle.jsx';

// Barra de filtros e exibição: busca, tipo, ordenação, favoritos e grade/lista.
export default function CatalogToolbar({
  filters,
  onChange,
  types,
  favoritesCount,
  showFavoritesFilter = true,
  viewMode = 'grid',
  onViewModeChange,
}) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="cat-toolbar">
      <div className="cat-search-field">
        <Icon name="search" size={16} />
        <input
          type="search"
          value={filters.search}
          onChange={(event) => set({ search: event.target.value })}
          placeholder="Filtrar por nome ou gênero…"
          aria-label="Filtrar por nome ou gênero"
        />
      </div>

      <div className="cat-toolbar-controls">
        <select
          className="cat-select"
          value={filters.type}
          onChange={(event) => set({ type: event.target.value })}
          aria-label="Filtrar por tipo de conteúdo"
        >
          <option value="">Todos os tipos</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <div className="cat-sort-group">
          <select
            className="cat-select"
            value={filters.sortBy}
            onChange={(event) =>
              set({ sortBy: event.target.value, dir: DEFAULT_DIRECTION[event.target.value] })
            }
            aria-label="Ordenar por"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                Ordenar: {option.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="cat-dir-btn"
            onClick={() => set({ dir: filters.dir === 'asc' ? 'desc' : 'asc' })}
            aria-label={filters.dir === 'asc' ? 'Ordem crescente (inverter)' : 'Ordem decrescente (inverter)'}
            title={filters.dir === 'asc' ? 'Ordem crescente (clique para inverter)' : 'Ordem decrescente (clique para inverter)'}
          >
            <Icon name="sortArrows" size={16} />
            <span>{filters.dir === 'asc' ? '↑' : '↓'}</span>
          </button>
        </div>

        {showFavoritesFilter && (
          <FavoritesToggle
            variant="button"
            active={Boolean(filters.favoritesOnly)}
            count={favoritesCount}
            onChange={(value) => set({ favoritesOnly: value })}
          />
        )}

        {onViewModeChange && (
          <div className="view-toggle" role="group" aria-label="Modo de exibição">
            <button
              type="button"
              className={viewMode === 'grid' ? 'view-btn view-btn-active' : 'view-btn'}
              onClick={() => onViewModeChange('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Visualizar em grade"
              title="Visualizar em grade"
            >
              <Icon name="viewGrid" size={16} />
            </button>
            <button
              type="button"
              className={viewMode === 'list' ? 'view-btn view-btn-active' : 'view-btn'}
              onClick={() => onViewModeChange('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="Visualizar em lista"
              title="Visualizar em lista"
            >
              <Icon name="viewList" size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
