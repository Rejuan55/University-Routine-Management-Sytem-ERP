import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from './api';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [meta, setMeta] = useState(null);
  const [ready, setReady] = useState(false);
  const [metaError, setMetaError] = useState('');

  const loadMeta = useCallback(async () => {
    try { setMeta((await api.get('/meta')).data); setMetaError(''); }
    catch { setMetaError('Cannot reach the server. Is the API running?'); }
  }, []);

  useEffect(() => {
    (async () => {
      await loadMeta();
      if (localStorage.getItem('token')) {
        try { setUser((await api.get('/auth/me')).data.user); } catch { localStorage.removeItem('token'); }
      }
      setReady(true);
    })();
  }, [loadMeta]);

  const signIn = (data) => { localStorage.setItem('token', data.token); setUser(data.user); };
  const signOut = () => { localStorage.removeItem('token'); setUser(null); };

  return <Ctx.Provider value={{ user, setUser, meta, loadMeta, ready, metaError, signIn, signOut }}>{children}</Ctx.Provider>;
}
