import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { MacerationLog } from '../types/perfume';

const DEMO_LOGS_PREFIX = 'macere_demo_logs_';
const DEMO_COLLECTION_KEY = 'macere_demo_collection_v1';

export function useMacerationLogs(perfumeId: string | undefined) {
  const { user, isDemoMode } = useAuth();
  const [logs, setLogs] = useState<MacerationLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !perfumeId) {
      setLogs([]);
      setLoading(false);
      return;
    }

    if (isDemoMode || !db) {
      const readLogs = () => {
        try {
          const raw = localStorage.getItem(`${DEMO_LOGS_PREFIX}${perfumeId}`);
          const parsed = raw ? (JSON.parse(raw) as MacerationLog[]) : [];
          parsed.sort((a, b) => b.dayNumber - a.dayNumber || b.loggedAt.localeCompare(a.loggedAt));
          setLogs(parsed);
        } catch {
          setLogs([]);
        }
        setLoading(false);
      };

      readLogs();
      window.addEventListener('macere-demo-logs-updated', readLogs);
      return () => window.removeEventListener('macere-demo-logs-updated', readLogs);
    }

    setLoading(true);
    const logsRef = collection(db, 'users', user.uid, 'collection', perfumeId, 'logs');
    const q = query(logsRef, orderBy('dayNumber', 'desc'));

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const next: MacerationLog[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<MacerationLog, 'id'>),
          id: d.id,
        }));
        setLogs(next);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => unsub();
  }, [user, perfumeId, isDemoMode]);

  const addLog = useCallback(
    async (entry: Omit<MacerationLog, 'id' | 'createdAt'>) => {
      if (!user || !perfumeId) throw new Error('Parfum tidak ditemukan.');
      const nowIso = new Date().toISOString();

      if (isDemoMode || !db) {
        const raw = localStorage.getItem(`${DEMO_LOGS_PREFIX}${perfumeId}`);
        const current = raw ? (JSON.parse(raw) as MacerationLog[]) : [];
        const nextLog: MacerationLog = {
          ...entry,
          id: `log-${Date.now().toString(36)}`,
          createdAt: nowIso,
        };
        const updated = [nextLog, ...current].sort(
          (a, b) => b.dayNumber - a.dayNumber || b.loggedAt.localeCompare(a.loggedAt),
        );
        localStorage.setItem(`${DEMO_LOGS_PREFIX}${perfumeId}`, JSON.stringify(updated));

        // Denormalize latest note onto parent bottle in demo storage
        const colRaw = localStorage.getItem(DEMO_COLLECTION_KEY);
        if (colRaw) {
          const col = JSON.parse(colRaw) as Array<Record<string, unknown>>;
          const nextCol = col.map((item) =>
            item.id === perfumeId
              ? {
                  ...item,
                  latestLogNote: entry.note,
                  latestLogDate: entry.loggedAt,
                  updatedAt: nowIso,
                }
              : item,
          );
          localStorage.setItem(DEMO_COLLECTION_KEY, JSON.stringify(nextCol));
          window.dispatchEvent(new Event('macere-demo-collection-updated'));
        }
        window.dispatchEvent(new Event('macere-demo-logs-updated'));
        return;
      }

      const logsRef = collection(db, 'users', user.uid, 'collection', perfumeId, 'logs');
      await addDoc(logsRef, { ...entry, createdAt: nowIso });

      // Keep parent perfume's latestLogNote synchronized for Tracker page
      const parentRef = doc(db, 'users', user.uid, 'collection', perfumeId);
      await updateDoc(parentRef, {
        latestLogNote: entry.note,
        latestLogDate: entry.loggedAt,
        updatedAt: nowIso,
      });
    },
    [user, perfumeId, isDemoMode],
  );

  return { logs, loading, addLog };
}
