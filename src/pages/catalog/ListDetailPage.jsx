import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Loading from '../../components/common/Loading.jsx';
import ContentCard from '../../components/catalog/ContentCard.jsx';
import SortableContentList from '../../components/catalog/SortableContentList.jsx';
import { getList, reorderListItems, removeListItem, renameList, deleteList } from '../../services/listService.js';
import { updateContent } from '../../services/contentService.js';
import { useProfile } from '../../hooks/useProfile.js';

export default function ListDetailPage() {
  const { id } = useParams(); const { profile } = useProfile();
  const navigate = useNavigate();
  const [list, setList] = useState(null); const [error, setError] = useState('');
  const load = useCallback(async () => { try { setList((await getList(id)).list); setError(''); } catch (e) { setError(e.message); } }, [id]);
  useEffect(() => { load(); }, [load]);
  async function reorder(next) { const old = list; setList({ ...list, items: next.map((content, sortOrder) => ({ content, sortOrder })) }); try { await reorderListItems(id, next.map((x) => x.id)); } catch (e) { setList(old); setError(e.message); } }
  async function remove(content) { if (!window.confirm(`Remover “${content.title}” desta lista?`)) return; try { await removeListItem(id, content.id); await load(); } catch (e) { setError(e.message); } }
  async function toggleFavorite(content) { const next = !content.isFavorite; setList((current) => ({ ...current, items: current.items.map((entry) => entry.content.id === content.id ? { ...entry, content: { ...entry.content, isFavorite: next } } : entry) })); try { await updateContent(content.id, { isFavorite: next }); } catch (e) { setList((current) => ({ ...current, items: current.items.map((entry) => entry.content.id === content.id ? { ...entry, content: { ...entry.content, isFavorite: !next } } : entry) })); setError(e.message); } }
  async function rename() { const name = window.prompt('Novo nome da lista', list.name); if (!name?.trim()) return; try { setList((await renameList(id, name)).list); } catch (e) { setError(e.message); } }
  async function removeList() { if (!window.confirm(`Excluir a lista “${list.name}”?`)) return; try { await deleteList(id); navigate('/listas'); } catch (e) { setError(e.message); } }
  if (!list && !error) return <Loading label="Carregando lista…" />;
  const items = (list?.items ?? []).map((entry) => entry.content);
  return <main className="main-content"><Link className="home-link" to="/listas">← Minhas listas</Link>{error && <Alert type="error">{error}<button className="link-button" onClick={load}> Tentar novamente</button></Alert>}
    {list && <><header className="page-header page-header-row"><div><h1>{list.name}</h1><p>{items.length} obras</p></div><div className="settings-actions"><button className="btn btn-ghost" onClick={rename}>Renomear</button><button className="btn btn-danger" onClick={removeList}>Excluir lista</button></div></header>
      {items.length ? <div className="media-grid"><SortableContentList items={items} onReorder={reorder} strategy="grid" renderItem={(item) => (
        <ContentCard item={item} timeZone={profile?.timezone ?? 'America/Sao_Paulo'} removeLabel="Remover da lista" onRemove={remove} onToggleFavorite={toggleFavorite} onOpen={() => navigate(`/catalogo/${item.categorySlug}`)} />
      )} /></div> : <p className="muted">Esta lista ainda não tem obras.</p>}</>}
  </main>;
}
