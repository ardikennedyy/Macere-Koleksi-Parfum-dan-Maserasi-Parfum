import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  writeBatch,
  getDocs,
  limit,
  query,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { MASTER_PERFUME_CATALOG } from '../data/perfumeCatalog';
import type { CatalogPerfume } from '../types/perfume';

const DEMO_CATALOG_KEY = 'macere_demo_custom_catalog';

export function useCatalog() {
  const { user, isDemoMode } = useAuth();
  const [remoteCatalog, setRemoteCatalog] = useState<CatalogPerfume[]>([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!user) return;

    if (isDemoMode || !db) {
      try {
        const raw = localStorage.getItem(DEMO_CATALOG_KEY);
        if (raw) setRemoteCatalog(JSON.parse(raw) as CatalogPerfume[]);
      } catch {
        setRemoteCatalog([]);
      }
      return;
    }

    const catalogRef = collection(db, 'perfume_catalog');

    // Auto-seed master catalog to Firestore once if empty
    const seedIfEmpty = async () => {
      try {
        const snap = await getDocs(query(catalogRef, limit(1)));
        if (snap.empty && db) {
          setSyncing(true);
          const batch = writeBatch(db);
          for (const item of MASTER_PERFUME_CATALOG) {
            batch.set(doc(db, 'perfume_catalog', item.id), {
              ...item,
              createdBy: user.uid,
            });
          }
          await batch.commit();
        }
      } catch (err) {
        console.warn('Gagal auto-seed katalog Firestore:', err);
      } finally {
        setSyncing(false);
      }
    };

    void seedIfEmpty();

    const unsub = onSnapshot(
      catalogRef,
      (snapshot) => {
        const items: CatalogPerfume[] = snapshot.docs.map((d) => ({
          ...(d.data() as CatalogPerfume),
          id: d.id,
        }));
        setRemoteCatalog(items);
      },
      (err) => {
        console.warn('Realtime katalog error, menggunakan katalog bawaan:', err);
      },
    );

    return () => unsub();
  }, [user, isDemoMode]);

  const catalog = useMemo(() => {
    const map = new Map<string, CatalogPerfume>();
    for (const item of MASTER_PERFUME_CATALOG) {
      map.set(item.id, item);
    }
    for (const item of remoteCatalog) {
      const localMaster = map.get(item.id);
      if (localMaster && item.imageUrl?.startsWith('/images/bottles/')) {
        map.set(item.id, { ...item, imageUrl: localMaster.imageUrl });
      } else {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      `${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`),
    );
  }, [remoteCatalog]);

  async function addCatalogPerfume(perfume: Omit<CatalogPerfume, 'id'>) {
    const slug = `${perfume.brand}-${perfume.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const id = `${slug}-${Date.now().toString(36)}`;
    const entry: CatalogPerfume = {
      ...perfume,
      id,
      isCustom: true,
      createdBy: user?.uid ?? 'anonymous',
    };

    if (isDemoMode || !db) {
      const next = [...remoteCatalog, entry];
      setRemoteCatalog(next);
      localStorage.setItem(DEMO_CATALOG_KEY, JSON.stringify(next));
      return entry;
    }

    await setDoc(doc(db, 'perfume_catalog', id), entry);
    return entry;
  }

  return { catalog, syncing, addCatalogPerfume };
}
