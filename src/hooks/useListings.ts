import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { ListingStatus, MarketListing } from '../types/perfume';

const DEMO_LISTINGS_KEY = 'macere_demo_market_listings_v1';

function readDemoListings(): MarketListing[] {
  try {
    const raw = localStorage.getItem(DEMO_LISTINGS_KEY);
    return raw ? (JSON.parse(raw) as MarketListing[]) : [];
  } catch {
    return [];
  }
}

function writeDemoListings(items: MarketListing[]) {
  localStorage.setItem(DEMO_LISTINGS_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('macere-demo-listings-updated'));
}

export function useListings() {
  const { user, isDemoMode } = useAuth();
  const [listings, setListings] = useState<MarketListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setListings([]);
      setLoading(false);
      return;
    }

    if (isDemoMode || !db) {
      const sync = () => {
        setListings(readDemoListings());
        setLoading(false);
      };
      sync();
      window.addEventListener('macere-demo-listings-updated', sync);
      return () => window.removeEventListener('macere-demo-listings-updated', sync);
    }

    setLoading(true);
    const ref = collection(db, 'market_listings');
    const q = query(ref, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      (snap) => {
        setListings(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<MarketListing, 'id'>),
            id: d.id,
          })),
        );
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.error('Market listings snapshot error:', err);
        setError('Gagal memuat Bursa Parfum secara real-time.');
        setLoading(false);
      },
    );

    return () => unsub();
  }, [user, isDemoMode]);

  const createListing = useCallback(
    async (
      input: Omit<MarketListing, 'id' | 'sellerUid' | 'sellerName' | 'status' | 'createdAt' | 'updatedAt'>,
    ) => {
      if (!user) throw new Error('Silakan login terlebih dahulu.');
      const nowIso = new Date().toISOString();
      const payload: Omit<MarketListing, 'id'> = {
        ...input,
        sellerUid: user.uid,
        sellerName: user.displayName || user.email?.split('@')[0] || 'Kolektor Maceré',
        status: 'tersedia',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (isDemoMode || !db) {
        const id = `mkt-${Date.now().toString(36)}`;
        writeDemoListings([{ ...payload, id }, ...readDemoListings()]);
        return id;
      }

      const ref = await addDoc(collection(db, 'market_listings'), payload);
      return ref.id;
    },
    [user, isDemoMode],
  );

  const updateListingStatus = useCallback(
    async (id: string, status: ListingStatus) => {
      if (!user) return;
      const updatedAt = new Date().toISOString();
      if (isDemoMode || !db) {
        writeDemoListings(
          readDemoListings().map((l) => (l.id === id ? { ...l, status, updatedAt } : l)),
        );
        return;
      }
      await updateDoc(doc(db, 'market_listings', id), { status, updatedAt });
    },
    [user, isDemoMode],
  );

  const deleteListing = useCallback(
    async (id: string) => {
      if (!user) return;
      if (isDemoMode || !db) {
        writeDemoListings(readDemoListings().filter((l) => l.id !== id));
        return;
      }
      await deleteDoc(doc(db, 'market_listings', id));
    },
    [user, isDemoMode],
  );

  return { listings, loading, error, createListing, updateListingStatus, deleteListing };
}
