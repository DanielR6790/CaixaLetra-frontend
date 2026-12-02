import { useCallback, useEffect, useState } from 'react';
import { getLists } from '../services/listService.js';

export function useLists() {
  const [state, setState] = useState({ lists: [], loading: true, error: '' });
  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try { const data = await getLists(); setState({ lists: data.lists, loading: false, error: '' }); }
    catch (error) { setState((s) => ({ ...s, loading: false, error: error.message })); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
