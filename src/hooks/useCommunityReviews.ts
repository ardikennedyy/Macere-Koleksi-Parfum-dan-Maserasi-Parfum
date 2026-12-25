import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { CommunityReview } from '../types/perfume';

const DEMO_REVIEWS_KEY = 'macere_demo_community_reviews';

function readDemoReviews(): CommunityReview[] {
  try {
    const raw = localStorage.getItem(DEMO_REVIEWS_KEY);
    return raw ? (JSON.parse(raw) as CommunityReview[]) : [];
  } catch {
    return [];
  }
}

export function useCommunityReviews(perfumeKey: string | undefined) {
  const { user, isDemoMode } = useAuth();
  const [reviews, setReviews] = useState<CommunityReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!perfumeKey) {
      setReviews([]);
      setLoading(false);
      return;
    }

    if (isDemoMode || !db) {
      const all = readDemoReviews().filter((r) => r.perfumeKey === perfumeKey);
      all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setReviews(all);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'perfume_reviews'),
      where('perfumeKey', '==', perfumeKey),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityReview, 'id'>) }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setReviews(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
    );

    return () => unsub();
  }, [perfumeKey, isDemoMode]);

  async function addReview(input: {
    brand: string;
    name: string;
    rating: number;
    comment: string;
  }) {
    if (!user || !perfumeKey) throw new Error('Anda harus masuk untuk mengirim ulasan.');
    const cleanComment = input.comment.trim();
    if (!cleanComment) throw new Error('Tulis ulasan singkat terlebih dahulu.');

    const payload: Omit<CommunityReview, 'id'> = {
      perfumeKey,
      brand: input.brand,
      name: input.name,
      authorUid: user.uid,
      authorName: user.displayName || user.email?.split('@')[0] || 'Kolektor Maceré',
      rating: Math.max(1, Math.min(5, Math.round(input.rating))),
      comment: cleanComment.slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    if (isDemoMode || !db) {
      const created: CommunityReview = { id: `demo-rev-${Date.now()}`, ...payload };
      const all = [created, ...readDemoReviews()];
      localStorage.setItem(DEMO_REVIEWS_KEY, JSON.stringify(all));
      setReviews(all.filter((r) => r.perfumeKey === perfumeKey));
      return;
    }

    await addDoc(collection(db, 'perfume_reviews'), payload);
  }

  async function deleteReview(reviewId: string) {
    if (isDemoMode || !db) {
      const all = readDemoReviews().filter((r) => r.id !== reviewId);
      localStorage.setItem(DEMO_REVIEWS_KEY, JSON.stringify(all));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      return;
    }

    await deleteDoc(doc(db, 'perfume_reviews', reviewId));
  }

  return { reviews, loading, addReview, deleteReview };
}
