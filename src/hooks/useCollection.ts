import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { buildSampleCollection } from '../data/sampleCollection';
import { MASTER_PERFUME_CATALOG } from '../data/perfumeCatalog';
import type { MacerationLog, UserPerfume } from '../types/perfume';

function resolveRealBottleImage(item: UserPerfume): string | null {
  if (!item.imageUrl?.startsWith('/images/bottles/')) return null;
  const byId = item.catalogId
    ? MASTER_PERFUME_CATALOG.find((c) => c.id === item.catalogId)
    : undefined;
  if (byId && !byId.imageUrl.startsWith('/images/bottles/')) return byId.imageUrl;

  const normBrand = item.brand.trim().toLowerCase();
  const normName = item.name.trim().toLowerCase();
  const byName = MASTER_PERFUME_CATALOG.find(
    (c) => c.brand.toLowerCase() === normBrand && c.name.toLowerCase() === normName,
  );
  if (byName && !byName.imageUrl.startsWith('/images/bottles/')) return byName.imageUrl;
  return null;
}

const DEMO_COLLECTION_KEY = 'macere_demo_collection_v1';
const DEMO_LOGS_PREFIX = 'macere_demo_logs_';

function readDemoCollection(): UserPerfume[] {
  try {
    const raw = localStorage.getItem(DEMO_COLLECTION_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UserPerfume[];
  } catch {
    return [];
  }
}

function writeDemoCollection(items: UserPerfume[]) {
  localStorage.setItem(DEMO_COLLECTION_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('macere-demo-collection-updated'));
}

export function useCollection() {
  const { user, isDemoMode } = useAuth();
  const [items, setItems] = useState<UserPerfume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }

    if (isDemoMode || !db) {
      const syncLocal = () => {
        const current = readDemoCollection();
        if (current.length === 0 && !localStorage.getItem('macere_demo_seeded')) {
          // Auto-seed sample collection on first demo visit
          const samples = buildSampleCollection();
          const created: UserPerfume[] = samples.map((s, idx) => {
            const id = `demo-${idx + 1}-${Date.now().toString(36)}`;
            const logs: MacerationLog[] = s.logs.map((l, lIdx) => ({
              ...l,
              id: `log-${idx}-${lIdx}`,
            }));
            localStorage.setItem(`${DEMO_LOGS_PREFIX}${id}`, JSON.stringify(logs));
            return { ...s.perfume, id };
          });
          localStorage.setItem('macere_demo_seeded', 'true');
          writeDemoCollection(created);
          setItems(created);
        } else {
          let changed = false;
          const upgraded = current.map((item) => {
            const realUrl = resolveRealBottleImage(item);
            if (realUrl) {
              changed = true;
              return { ...item, imageUrl: realUrl };
            }
            return item;
          });
          if (changed) {
            localStorage.setItem(DEMO_COLLECTION_KEY, JSON.stringify(upgraded));
          }
          setItems(upgraded);
        }
        setLoading(false);
      };

      syncLocal();
      window.addEventListener('macere-demo-collection-updated', syncLocal);
      return () => window.removeEventListener('macere-demo-collection-updated', syncLocal);
    }

    setLoading(true);
    const colRef = collection(db, 'users', user.uid, 'collection');
    const q = query(colRef, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const next: UserPerfume[] = snapshot.docs.map((d) => {
          const data = {
            ...(d.data() as Omit<UserPerfume, 'id'>),
            id: d.id,
          };
          const realUrl = resolveRealBottleImage(data);
          if (realUrl && db) {
            // Upgrade old template image URL to real bottle photo in Firestore
            void updateDoc(doc(db, 'users', user.uid, 'collection', d.id), {
              imageUrl: realUrl,
            });
            return { ...data, imageUrl: realUrl };
          }
          return data;
        });
        setItems(next);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore collection error:', err);
        setError('Gagal memuat koleksi real-time. Periksa Firestore Rules atau koneksi Anda.');
        setLoading(false);
      },
    );

    return () => unsub();
  }, [user, isDemoMode]);

  const addPerfume = useCallback(
    async (
      perfume: Omit<UserPerfume, 'id' | 'createdAt' | 'updatedAt'>,
      initialLog?: Omit<MacerationLog, 'id' | 'createdAt'>,
    ): Promise<string> => {
      if (!user) throw new Error('Silakan login terlebih dahulu.');
      const nowIso = new Date().toISOString();
      const payload: Omit<UserPerfume, 'id'> = {
        ...perfume,
        latestLogNote: initialLog?.note ?? perfume.latestLogNote ?? '',
        latestLogDate: initialLog?.loggedAt ?? perfume.latestLogDate ?? '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (isDemoMode || !db) {
        const id = `demo-${Date.now().toString(36)}`;
        const next = [{ ...payload, id }, ...readDemoCollection()];
        writeDemoCollection(next);
        if (initialLog) {
          const logs: MacerationLog[] = [
            { ...initialLog, id: `log-${Date.now().toString(36)}`, createdAt: nowIso },
          ];
          localStorage.setItem(`${DEMO_LOGS_PREFIX}${id}`, JSON.stringify(logs));
        }
        return id;
      }

      const colRef = collection(db, 'users', user.uid, 'collection');
      const docRef = await addDoc(colRef, payload);
      if (initialLog) {
        const logsRef = collection(db, 'users', user.uid, 'collection', docRef.id, 'logs');
        await addDoc(logsRef, { ...initialLog, createdAt: nowIso });
      }
      return docRef.id;
    },
    [user, isDemoMode],
  );

  const updatePerfume = useCallback(
    async (id: string, updates: Partial<Omit<UserPerfume, 'id'>>) => {
      if (!user) throw new Error('Silakan login terlebih dahulu.');
      const updatedAt = new Date().toISOString();

      if (isDemoMode || !db) {
        const current = readDemoCollection();
        const next = current.map((item) =>
          item.id === id ? { ...item, ...updates, updatedAt } : item,
        );
        writeDemoCollection(next);
        return;
      }

      const docRef = doc(db, 'users', user.uid, 'collection', id);
      await updateDoc(docRef, { ...updates, updatedAt });
    },
    [user, isDemoMode],
  );

  const deletePerfume = useCallback(
    async (id: string) => {
      if (!user) throw new Error('Silakan login terlebih dahulu.');

      if (isDemoMode || !db) {
        const current = readDemoCollection();
        writeDemoCollection(current.filter((item) => item.id !== id));
        localStorage.removeItem(`${DEMO_LOGS_PREFIX}${id}`);
        return;
      }

      // Clean up nested maceration logs subcollection first to avoid orphaned docs
      const logsSnap = await getDocs(collection(db, 'users', user.uid, 'collection', id, 'logs'));
      if (!logsSnap.empty) {
        const batch = writeBatch(db);
        for (const logDoc of logsSnap.docs) {
          batch.delete(logDoc.ref);
        }
        await batch.commit();
      }
      await deleteDoc(doc(db, 'users', user.uid, 'collection', id));
    },
    [user, isDemoMode],
  );

  const seedSampleCollection = useCallback(async () => {
    if (!user) return;
    const samples = buildSampleCollection();
    for (const sample of samples) {
      const id = await addPerfume(sample.perfume);
      if (isDemoMode || !db) {
        const logs: MacerationLog[] = sample.logs.map((l, idx) => ({
          ...l,
          id: `log-${idx}-${Date.now().toString(36)}`,
        }));
        localStorage.setItem(`${DEMO_LOGS_PREFIX}${id}`, JSON.stringify(logs));
      } else {
        const logsRef = collection(db, 'users', user.uid, 'collection', id, 'logs');
        for (const l of sample.logs) {
          await addDoc(logsRef, l);
        }
      }
    }
  }, [user, isDemoMode, addPerfume]);

  return {
    items,
    loading,
    error,
    addPerfume,
    updatePerfume,
    deletePerfume,
    seedSampleCollection,
  };
}
