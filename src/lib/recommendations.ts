import type { CatalogPerfume, LayeringPair, UserPerfume, WeatherMood } from '../types/perfume';
import { computeMacerationProgress } from './maceration';

export interface ScentRecommendation {
  perfume: {
    id: string;
    brand: string;
    name: string;
    description: string;
    notes: string[];
    imageUrl: string;
    inCollection: boolean;
  };
  readyCount: number;
}

export function getReadyPerfumes(collection: UserPerfume[], now: Date = new Date()): UserPerfume[] {
  return collection.filter((item) => {
    const prog = computeMacerationProgress(item.macerationStartDate, item.macerationTargetDays, item.status, now);
    return prog.isReady;
  });
}

export function pickScentOfTheDay(
  collection: UserPerfume[],
  catalog: CatalogPerfume[],
  mood: WeatherMood,
  options?: { excludeId?: string; randomFn?: () => number; now?: Date },
): ScentRecommendation | null {
  const randomFn = options?.randomFn ?? Math.random;
  const now = options?.now ?? new Date();
  const ready = getReadyPerfumes(collection, now);

  const moodReady = ready.filter((p) => p.weatherTags.includes(mood));
  const poolFromCollection = moodReady.length > 0 ? moodReady : ready;

  if (poolFromCollection.length > 0) {
    const filtered =
      options?.excludeId && poolFromCollection.length > 1
        ? poolFromCollection.filter((p) => p.id !== options.excludeId)
        : poolFromCollection;
    const picked = filtered[Math.floor(randomFn() * filtered.length)] ?? filtered[0];
    return {
      perfume: {
        id: picked.id,
        brand: picked.brand,
        name: picked.name,
        description: picked.description,
        notes: [...picked.topNotes.slice(0, 2), ...picked.middleNotes.slice(0, 1), ...picked.baseNotes.slice(0, 1)],
        imageUrl: picked.imageUrl,
        inCollection: true,
      },
      readyCount: ready.length,
    };
  }

  // Fallback to Master Catalog when user has no ready perfumes yet
  const moodCatalog = catalog.filter((p) => p.weatherTags.includes(mood));
  const fallbackPool = moodCatalog.length > 0 ? moodCatalog : catalog;
  if (fallbackPool.length === 0) return null;

  const filteredFallback =
    options?.excludeId && fallbackPool.length > 1
      ? fallbackPool.filter((p) => p.id !== options.excludeId)
      : fallbackPool;
  const picked = filteredFallback[Math.floor(randomFn() * filteredFallback.length)] ?? filteredFallback[0];

  return {
    perfume: {
      id: picked.id,
      brand: picked.brand,
      name: picked.name,
      description: picked.description,
      notes: [...picked.topNotes.slice(0, 2), ...picked.middleNotes.slice(0, 1), ...picked.baseNotes.slice(0, 1)],
      imageUrl: picked.imageUrl,
      inCollection: false,
    },
    readyCount: 0,
  };
}

interface CuratedRecipe {
  id: string;
  categoryTitle: string;
  baseKeywords: string[];
  topperKeywords: string[];
  fallbackBaseId: string;
  fallbackTopperId: string;
  description: string;
}

const CURATED_LAYERING_RECIPES: CuratedRecipe[] = [
  {
    id: 'malam-elegan',
    categoryTitle: 'MALAM & ELEGAN',
    baseKeywords: ['Woody', 'Oriental'],
    topperKeywords: ['Sweet'],
    fallbackBaseId: 'le-labo-santal-33',
    fallbackTopperId: 'diptyque-eau-duelle',
    description: 'Kombinasi hangat vanilla dan kayu cendana yang elegan untuk malam hari.',
  },
  {
    id: 'segar-bersih',
    categoryTitle: 'SEGAR & BERSIH',
    baseKeywords: ['Fresh', 'Floral'],
    topperKeywords: ['Fresh'],
    fallbackBaseId: 'byredo-blanche',
    fallbackTopperId: 'jo-malone-wood-sage-sea-salt',
    description: 'Perpaduan linen bersih dan angin laut yang menenangkan untuk aktivitas siang.',
  },
  {
    id: 'hangat-berempah',
    categoryTitle: 'HANGAT & BEREMPAH',
    baseKeywords: ['Oriental', 'Woody'],
    topperKeywords: ['Fresh', 'Sweet'],
    fallbackBaseId: 'tom-ford-oud-wood',
    fallbackTopperId: 'creed-aventus',
    description: 'Sentuhan buah segar di atas kayu oud yang dalam, memberi kesan berwibawa.',
  },
];

export function generateLayeringIdeas(
  collection: UserPerfume[],
  catalog: CatalogPerfume[],
): LayeringPair[] {
  const catalogById = new Map(catalog.map((c) => [c.id, c]));

  return CURATED_LAYERING_RECIPES.map((recipe) => {
    const baseFromUser = collection.find((p) => recipe.baseKeywords.includes(p.aromaFamily));
    const topperFromUser = collection.find(
      (p) => p.id !== baseFromUser?.id && recipe.topperKeywords.includes(p.aromaFamily),
    );

    const fallbackBase = catalogById.get(recipe.fallbackBaseId) ?? catalog[0];
    const fallbackTopper = catalogById.get(recipe.fallbackTopperId) ?? catalog[1] ?? catalog[0];

    const base = baseFromUser
      ? {
          id: baseFromUser.id,
          brand: baseFromUser.brand,
          name: baseFromUser.name,
          imageUrl: baseFromUser.imageUrl,
          inCollection: true,
        }
      : {
          brand: fallbackBase?.brand ?? 'Le Labo',
          name: fallbackBase?.name ?? 'Santal 33',
          imageUrl: fallbackBase?.imageUrl ?? '/images/bottles/amber-warm.png',
          inCollection: false,
        };

    const topper = topperFromUser
      ? {
          id: topperFromUser.id,
          brand: topperFromUser.brand,
          name: topperFromUser.name,
          imageUrl: topperFromUser.imageUrl,
          inCollection: true,
        }
      : {
          brand: fallbackTopper?.brand ?? 'Diptyque',
          name: fallbackTopper?.name ?? 'Eau Duelle',
          imageUrl: fallbackTopper?.imageUrl ?? '/images/bottles/golden-honey.png',
          inCollection: false,
        };

    return {
      id: recipe.id,
      categoryTitle: recipe.categoryTitle,
      base,
      topper,
      description: recipe.description,
    };
  });
}
