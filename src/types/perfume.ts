export type PerfumeRegion = 'Timur Tengah' | 'Eropa' | 'Indonesia' | 'Lainnya';

export type AromaFamily = 'Fresh' | 'Sweet' | 'Woody' | 'Oriental' | 'Floral';

export type PerfumeStatus = 'siap_pakai' | 'maserasi';

export type WeatherMood = 'Panas' | 'Hujan' | 'Hangout' | 'Formal';

export interface PerfumeMoments {
  siang: boolean;
  malam: boolean;
  indoor: boolean;
  outdoor: boolean;
}

export interface CatalogPerfume {
  id: string;
  brand: string;
  name: string;
  region: PerfumeRegion;
  country: string;
  concentration: string;
  aromaFamily: AromaFamily;
  aromaTags: string[];
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  longevityScore: number; // 1-10
  longevityLabel: string;
  sillageScore: number; // 1-10
  sillageLabel: string;
  moments: PerfumeMoments;
  weatherTags: WeatherMood[];
  description: string;
  imageUrl: string;
  isCustom?: boolean;
  createdBy?: string;
}

export interface UserPerfume {
  id: string;
  catalogId?: string;
  brand: string;
  name: string;
  region: PerfumeRegion;
  country: string;
  concentration: string;
  volumeMl: number;
  batchCode: string;
  aromaFamily: AromaFamily;
  aromaTags: string[];
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  longevityScore: number;
  longevityLabel: string;
  sillageScore: number;
  sillageLabel: string;
  moments: PerfumeMoments;
  weatherTags: WeatherMood[];
  description: string;
  imageUrl: string;
  status: PerfumeStatus;
  macerationStartDate: string; // YYYY-MM-DD
  macerationTargetDays: number;
  personalReview: string;
  latestLogNote?: string;
  latestLogDate?: string;
  fillLevelPercent?: number; // 0-100
  wearCount?: number;
  lastWornDate?: string; // YYYY-MM-DD
  wearHistory?: string[]; // YYYY-MM-DD[]
  personalRating?: number; // 1-5
  purchasePriceIdr?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistItem {
  id: string;
  catalogId: string;
  brand: string;
  name: string;
  region: PerfumeRegion;
  country: string;
  concentration: string;
  aromaFamily: AromaFamily;
  aromaTags: string[];
  imageUrl: string;
  estimatedPrice?: string;
  note?: string;
  createdAt: string;
}

export interface SavedLayeringRecipe {
  id: string;
  categoryTitle: string;
  base: {
    id?: string;
    brand: string;
    name: string;
    imageUrl: string;
  };
  topper: {
    id?: string;
    brand: string;
    name: string;
    imageUrl: string;
  };
  description: string;
  createdAt: string;
}

export type ListingCondition = 'baru' | 'preloved' | 'decant';
export type ListingStatus = 'tersedia' | 'terjual';

export interface MarketListing {
  id: string;
  sellerUid: string;
  sellerName: string;
  whatsapp: string; // normalized 628...
  city: string;
  brand: string;
  name: string;
  region: PerfumeRegion;
  concentration: string;
  aromaFamily: AromaFamily;
  aromaTags: string[];
  imageUrl: string;
  condition: ListingCondition;
  volumeMl: number;
  fillLevelPercent: number;
  batchCode?: string;
  macerationDays?: number;
  priceIdr: number;
  note: string;
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MacerationLog {
  id: string;
  dayNumber: number;
  title: string;
  note: string;
  loggedAt: string; // YYYY-MM-DD
  createdAt: string;
}

export interface MacerationProgress {
  elapsedDays: number;
  targetDays: number;
  remainingDays: number;
  percentage: number;
  isReady: boolean;
}

export interface LayeringPair {
  id: string;
  categoryTitle: string;
  base: {
    id?: string;
    brand: string;
    name: string;
    imageUrl: string;
    inCollection: boolean;
  };
  topper: {
    id?: string;
    brand: string;
    name: string;
    imageUrl: string;
    inCollection: boolean;
  };
  description: string;
}

export interface PublicShowcaseBottle {
  brand: string;
  name: string;
  region: PerfumeRegion;
  concentration: string;
  aromaFamily: AromaFamily;
  imageUrl: string;
  status: PerfumeStatus;
  personalRating?: number;
}

export interface PublicCollectorProfile {
  uid: string;
  displayName: string;
  photoURL?: string | null;
  bio?: string;
  city?: string;
  isPublic: boolean;
  bottleCount: number;
  topFamily?: string;
  showcase: PublicShowcaseBottle[];
  updatedAt: string;
}

export interface CommunityReview {
  id: string;
  perfumeKey: string;
  brand: string;
  name: string;
  authorUid: string;
  authorName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}
