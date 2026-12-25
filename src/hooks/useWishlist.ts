import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { CatalogPerfume, WishlistItem } from '../types/perfume';

const DEMO_WISHLIST_KEY = 'macere_demo_wishlist_v1';

function readDemoWishlist(): WishlistItem[] {
  try {
    const raw = localStorage.getItem(DEMO_WISHLIST_KEY);
    return raw ? (JSON.parse(raw) as WishlistItem[]) : [];
  } catch {
    return [];
  }
}

function writeDemoWishlist(items: WishlistItem[]) {
  localStorage.setItem(DEMO_WISHLIST_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('macere-demo-wishlist-updated'));
}

export function useWishlist() {
  const { user, isDemoMode } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }

    if (isDemoMode || !db) {
      const sync = () => setWishlist(readDemoWishlist());
      sync();
      window.addEventListener('macere-demo-wishlist-updated', sync);
      return () => window.removeEventListener('macere-demo-wishlist-updated', sync);
    }

    const ref = collection(db, 'users', user.uid, 'wishlist');
    const q = query(ref, orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setWishlist(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<WishlistItem, 'id'>),
            id: d.id,
          })),
        );
      },
      () => {},
    );
    return () => unsub();
  }, [user, isDemoMode]);

  const toggleWishlist = useCallback(
    async (perfume: CatalogPerfume) => {
      if (!user) return;
      const existing = wishlist.find((w) => w.catalogId === perfume.id);

      if (existing) {
        if (isDemoMode || !db) {
          writeDemoWishlist(readDemoWishlist().filter((w) => w.id !== existing.id));
          return;
        }
        await deleteDoc(doc(db, 'users', user.uid, 'wishlist', existing.id));
        return;
      }

      const payload: Omit<WishlistItem, 'id'> = {
        catalogId: perfume.id,
        brand: perfume.brand,
        name: perfume.name,
        region: perfume.region,
        country: perfume.country,
        concentration: perfume.concentration,
        aromaFamily: perfume.aromaFamily,
        aromaTags: perfume.aromaTags,
        imageUrl: perfume.imageUrl,
        createdAt: new Date().toISOString(),
      };

      if (isDemoMode || !db) {
        const next = [{ ...payload, id: `wl-${Date.now().toString(36)}` }, ...readDemoWishlist()];
        writeDemoWishlist(next);
        return;
      }

      await addDoc(collection(db, 'users', user.uid, 'wishlist'), payload);
    },
    [user, isDemoMode, wishlist],
  );

  const removeFromWishlist = useCallback(
    async (id: string) => {
      if (!user) return;
      if (isDemoMode || !db) {
        writeDemoWishlist(readDemoWishlist().filter((w) => w.id !== id));
        return;
      }
      await deleteDoc(doc(db, 'users', user.uid, 'wishlist', id));
    },
    [user, isDemoMode],
  );

  return { wishlist, toggleWishlist, removeFromWishlist };
}
