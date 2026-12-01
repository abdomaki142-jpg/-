import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { auth } from '../lib/auth';
import { db } from '../lib/db';

const AppCtx = createContext(null);

export function useApp() {
  return useContext(AppCtx);
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(auth.getCurrentUser());
  const [isOwner, setIsOwner] = useState(false);
  const [favorites, setFavorites] = useState({});

  useEffect(() => {
    const sync = (u) => {
      setUser(u || null);
      setIsOwner(!!u && auth.isAppOwner());
    };
    sync(auth.getCurrentUser());
    const unsub = auth.onAuthChange(sync);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const loadFavorites = useCallback(async () => {
    if (!auth.isAuthenticated()) {
      setFavorites({});
      return;
    }
    try {
      const rows = await db.select('favorites');
      const map = {};
      rows.forEach((r) => {
        map[r.recitationId] = r;
      });
      setFavorites(map);
    } catch (e) {
      setFavorites({});
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites, user?.id]);

  const toggleFavorite = useCallback(async (rec) => {
    if (!rec || !rec.id) return { needsAuth: true };
    if (!auth.isAuthenticated()) {
      const u = await auth.signIn();
      if (!u) return { needsAuth: true };
    }
    const existing = await db.get('favorites', rec.id);
    if (existing) {
      await db.delete('favorites', rec.id);
      setFavorites((prev) => {
        const next = { ...prev };
        delete next[rec.id];
        return next;
      });
      return { favorite: false };
    }
    const row = await db.insert(
      'favorites',
      {
        recitationId: rec.id,
        title: rec.title || '',
        sectionName: rec.sectionName || '',
        audioUrl: rec.audioUrl || '',
      },
      rec.id,
    );
    setFavorites((prev) => ({ ...prev, [rec.id]: row }));
    return { favorite: true };
  }, []);

  const signIn = useCallback(async () => {
    await auth.signIn();
  }, []);

  return (
    <AppCtx.Provider value={{ user, isOwner, favorites, toggleFavorite, signIn, reloadFavorites: loadFavorites }}>
      {children}
    </AppCtx.Provider>
  );
}