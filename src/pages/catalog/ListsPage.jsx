import { useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/common/Alert.jsx';
import Loading from '../../components/common/Loading.jsx';
import { createList } from '../../services/listService.js';
import { useLists } from '../../hooks/useLists.js';

export default function ListsPage() {
  const { lists, loading, error, reload } = useLists();
  const [name, setName] = useState(''); const [message, setMessage] = useState('');
  async function submit(event) { event.preventDefault(); setMessage(''); try { await createList(name); setName(''); await reload(); } catch (e) { setMessage(e.message); } }
  return <main className="main-content"><header className="page-header"><h1>Minhas listas</h1><p>Organize obras em listas personalizadas.</p></header>
    {(error || message) && <Alert type="error">{error || message}</Alert>}
    <form className="settings-actions" onSubmit={submit}><input className="text-field" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Nome da lista" aria-label="Nome da lista" required/><button className="btn btn-primary" type="submit">Criar lista</button></form>
    {loading ? <Loading label="Carregando listas…"/> : lists.length ? <div className="media-grid">{lists.map((list) => <Link className="media-card list-overview-card" to={`/listas/${list.id}`} key={list.id}><h2>{list.name}</h2><p>{list.itemCount} {list.itemCount === 1 ? 'obra' : 'obras'}</p></Link>)}</div> : <p className="muted">Você ainda não criou listas.</p>}
  </main>;
}
