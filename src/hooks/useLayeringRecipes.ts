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
import type { SavedLayeringRecipe } from '../types/perfume';

const DEMO_RECIPES_KEY = 'macere_demo_layering_recipes_v1';

function readDemoRecipes(): SavedLayeringRecipe[] {
  try {
    const raw = localStorage.getItem(DEMO_RECIPES_KEY);
    return raw ? (JSON.parse(raw) as SavedLayeringRecipe[]) : [];
  } catch {
    return [];
  }
}

function writeDemoRecipes(items: SavedLayeringRecipe[]) {
  localStorage.setItem(DEMO_RECIPES_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('macere-demo-recipes-updated'));
}

export function useLayeringRecipes() {
  const { user, isDemoMode } = useAuth();
  const [recipes, setRecipes] = useState<SavedLayeringRecipe[]>([]);

  useEffect(() => {
    if (!user) {
      setRecipes([]);
      return;
    }

    if (isDemoMode || !db) {
      const sync = () => setRecipes(readDemoRecipes());
      sync();
      window.addEventListener('macere-demo-recipes-updated', sync);
      return () => window.removeEventListener('macere-demo-recipes-updated', sync);
    }

    const ref = collection(db, 'users', user.uid, 'layering_recipes');
    const q = query(ref, orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setRecipes(
          snap.docs.map((d) => ({
            ...(d.data() as Omit<SavedLayeringRecipe, 'id'>),
            id: d.id,
          })),
        );
      },
      () => {},
    );
    return () => unsub();
  }, [user, isDemoMode]);

  const addRecipe = useCallback(
    async (recipe: Omit<SavedLayeringRecipe, 'id' | 'createdAt'>) => {
      if (!user) return;
      const payload: Omit<SavedLayeringRecipe, 'id'> = {
        ...recipe,
        createdAt: new Date().toISOString(),
      };

      if (isDemoMode || !db) {
        const next = [{ ...payload, id: `lr-${Date.now().toString(36)}` }, ...readDemoRecipes()];
        writeDemoRecipes(next);
        return;
      }

      await addDoc(collection(db, 'users', user.uid, 'layering_recipes'), payload);
    },
    [user, isDemoMode],
  );

  const deleteRecipe = useCallback(
    async (id: string) => {
      if (!user) return;
      if (isDemoMode || !db) {
        writeDemoRecipes(readDemoRecipes().filter((r) => r.id !== id));
        return;
      }
      await deleteDoc(doc(db, 'users', user.uid, 'layering_recipes', id));
    },
    [user, isDemoMode],
  );

  return { recipes, addRecipe, deleteRecipe };
}
