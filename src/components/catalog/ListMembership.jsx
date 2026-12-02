import { useEffect, useState } from 'react';
import Alert from '../common/Alert.jsx';
import { addListItem, getList, getLists, removeListItem } from '../../services/listService.js';

export default function ListMembership({ contentId }) {
  const [lists, setLists] = useState([]); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [open, setOpen] = useState(true);
  async function load() {
    try {
      const data = await getLists();
      setLists((current) => data.lists.map((list) => ({
        ...list,
        containsContent: current.find((entry) => entry.id === list.id)?.containsContent ?? false,
      })));
      const results = await Promise.allSettled(data.lists.map((list) => getList(list.id)));
      setLists(data.lists.map((list, index) => ({
        ...list,
        containsContent: results[index].status === 'fulfilled'
          ? results[index].value.list.items.some((entry) => entry.content?.id === contentId)
          : false,
      })));
      setError(results.some((result) => result.status === 'rejected')
        ? 'NÃ£o foi possÃ­vel verificar algumas listas. VocÃª ainda pode tentar adicionar a obra.'
        : '');
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { load(); }, [contentId]);
  async function toggle(list, checked) {
    const previous = list.containsContent;
    setLists((current) => current.map((entry) => entry.id === list.id ? { ...entry, containsContent: checked } : entry));
    setBusy(true); setError('');
    try {
      if (checked) {
        const result = await addListItem(list.id, contentId);
        const containsContent = result.list.items.some((entry) => entry.content?.id === contentId);
        setLists((current) => current.map((entry) => entry.id === list.id ? { ...entry, containsContent } : entry));
      } else {
        await removeListItem(list.id, contentId);
      }
    } catch (e) {
      setLists((current) => current.map((entry) => entry.id === list.id ? { ...entry, containsContent: previous } : entry));
      setError(e.message);
    } finally { setBusy(false); }
  }
  return <section className="review-box"><button type="button" className="btn btn-ghost btn-sm" aria-expanded={open} onClick={() => setOpen((value) => !value)}>Listas</button>{open && <>
    {error && <Alert type="error">{error}</Alert>}
    {lists.length ? lists.map((list) => <label className="check" key={list.id}><input type="checkbox" checked={Boolean(list.containsContent)} disabled={busy} onChange={(event) => toggle(list, event.target.checked)}/>{list.name}</label>) : <p className="muted">Crie sua primeira lista na página <a href="/listas">Listas</a>.</p>}
  </>}
  </section>;
}
