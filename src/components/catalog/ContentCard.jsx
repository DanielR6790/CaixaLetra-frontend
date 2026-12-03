import Icon from '../common/Icon.jsx';
import HeartIcon from '../common/HeartIcon.jsx';
import { formatDate } from '../../utils/dates.js';
import { STATUS_LABEL } from '../../utils/status.js';

function getCardSubtitle(item) {
  const firstGenre = item.genre?.split(',')[0]?.trim();
  const descriptor = firstGenre || item.contentType;
  return [item.releaseYear, descriptor].filter(Boolean).join(' · ');
}

// Card de uma obra: modo grade (pôster) ou lista horizontal.
export default function ContentCard({
  item,
  timeZone,
  viewMode = 'grid',
  showCheckbox,
  showStatus,
  showReview,
  onOpen,
  onToggle,
  onToggleFavorite,
  onRemove,
  hideFavorite = false,
  removeLabel = 'Remover do catálogo',
}) {
  const subtitle = getCardSubtitle(item);
  const favorite = Boolean(item.isFavorite);
  const addedLabel = formatDate(item.addedAt, timeZone);

  if (viewMode === 'list') {
    return (
      <article className="media-card media-card-list">
        <button
          type="button"
          className="media-list-cover"
          onClick={() => onOpen(item)}
          aria-label={`Abrir detalhes de ${item.title}`}
        >
          {item.coverUrl ? (
            <img src={item.coverUrl} alt={`Capa de ${item.title}`} loading="lazy" />
          ) : (
            <span className="media-cover-empty" aria-hidden="true">
              {item.title.charAt(0).toUpperCase()}
            </span>
          )}
        </button>

        <div className="media-list-body">
          <div className="media-list-top">
            <h3 title={item.title}>
              <button type="button" className="media-title-btn" onClick={() => onOpen(item)}>
                {item.title}
              </button>
            </h3>
            <p className="media-meta">{subtitle || 'Sem detalhes'}</p>
          </div>

          {showReview && item.review?.reviewText && (
            <p className="media-review">{item.review.reviewText}</p>
          )}

          <div className="media-list-foot">
            <span className="media-date">Adicionado {addedLabel}</span>
            {showStatus && (
              <span className={`status-chip status-${item.status}`}>{STATUS_LABEL[item.status]}</span>
            )}
            {showCheckbox && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={item.status === 'consumido'}
                  onChange={() => onToggle(item)}
                />
                Marcar como consumido
              </label>
            )}
          </div>
        </div>

        <div className="media-list-actions">
          {!hideFavorite && <>
          {item.review && (
            <span className="media-rating-badge media-rating-inline" title="Sua nota">
              <Icon name="star" size={12} filled />
              {item.review.rating}/10
            </span>
          )}
          <button
            type="button"
            className={favorite ? 'media-fav media-fav-inline media-fav-active' : 'media-fav media-fav-inline'}
            onClick={() => onToggleFavorite(item)}
            aria-pressed={favorite}
            aria-label={
              favorite ? `Remover ${item.title} dos favoritos` : `Adicionar ${item.title} aos favoritos`
            }
            title={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          >
            <HeartIcon filled={favorite} size={16} />
          </button>
          </>}
          <button
            type="button"
            className="media-remove media-remove-inline"
            onClick={() => onRemove(item)}
            aria-label={`Remover ${item.title}`}
            title={removeLabel}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="media-card">
      <div className="media-cover">
        <button
          type="button"
          className="media-open"
          onClick={() => onOpen(item)}
          aria-label={`Abrir detalhes de ${item.title}`}
        >
          {item.coverUrl ? (
            <img src={item.coverUrl} alt={`Capa de ${item.title}`} loading="lazy" />
          ) : (
            <span className="media-cover-empty" aria-hidden="true">
              {item.title.charAt(0).toUpperCase()}
            </span>
          )}
        </button>

        {item.review && (
          <span className="media-rating-badge" title="Sua nota">
            <Icon name="star" size={12} filled />
            {item.review.rating}/10
          </span>
        )}

        {!hideFavorite && <button
          type="button"
          className={favorite ? 'media-fav media-fav-active' : 'media-fav'}
          onClick={() => onToggleFavorite(item)}
          aria-pressed={favorite}
          aria-label={
            favorite
              ? `Remover ${item.title} dos favoritos`
              : `Adicionar ${item.title} aos favoritos`
          }
          title={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <HeartIcon filled={favorite} size={16} />
        </button>}

        <button
          type="button"
          className="media-remove"
          onClick={() => onRemove(item)}
          aria-label={`Remover ${item.title}`}
          title={removeLabel}
        >
          <Icon name="close" size={16} />
        </button>
      </div>

      <div className="media-info">
        <h3 title={item.title}>
          <button type="button" className="media-title-btn" onClick={() => onOpen(item)}>
            {item.title}
          </button>
        </h3>
        <p className="media-meta">{subtitle || 'Sem detalhes'}</p>

        {showStatus && (
          <span className={`status-chip status-${item.status}`}>{STATUS_LABEL[item.status]}</span>
        )}

        {showCheckbox && (
          <label className="check">
            <input
              type="checkbox"
              checked={item.status === 'consumido'}
              onChange={() => onToggle(item)}
            />
            Marcar como consumido
          </label>
        )}

        <div className="media-foot">
          <span className="media-date">Adicionado {addedLabel}</span>
          {item.review && (
            <span className="media-foot-rating" title={`Nota ${item.review.rating} de 10`}>
              <Icon name="star" size={13} filled />
              {item.review.rating}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
