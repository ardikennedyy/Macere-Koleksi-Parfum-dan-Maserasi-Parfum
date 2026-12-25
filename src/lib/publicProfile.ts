import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { PublicCollectorProfile, PublicShowcaseBottle, UserPerfume } from '../types/perfume';

function pickTopFamily(items: UserPerfume[]): string | undefined {
  if (items.length === 0) return undefined;
  const counts: Record<string, number> = {};
  for (const item of items) {
    counts[item.aromaFamily] = (counts[item.aromaFamily] || 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
}

function toSafeImageUrl(url: string): string {
  // Keep public_profiles document small and fast; skip giant inline base64 uploads
  if (url.startsWith('data:image/') && url.length > 40000) {
    return '/images/bottles/amber-warm.jpg';
  }
  return url;
}

export async function publishPublicProfile(params: {
  uid: string;
  displayName: string;
  photoURL?: string | null;
  bio?: string;
  city?: string;
  items: UserPerfume[];
}): Promise<PublicCollectorProfile> {
  const showcase: PublicShowcaseBottle[] = params.items.slice(0, 36).map((item) => ({
    brand: item.brand,
    name: item.name,
    region: item.region,
    concentration: item.concentration,
    aromaFamily: item.aromaFamily,
    imageUrl: toSafeImageUrl(item.imageUrl),
    status: item.status,
    ...(typeof item.personalRating === 'number' ? { personalRating: item.personalRating } : {}),
  }));

  const payload: PublicCollectorProfile = {
    uid: params.uid,
    displayName: params.displayName.trim() || 'Kolektor Maceré',
    photoURL: params.photoURL || null,
    bio: params.bio?.trim().slice(0, 300) || '',
    city: params.city?.trim().slice(0, 100) || '',
    isPublic: true,
    bottleCount: params.items.length,
    topFamily: pickTopFamily(params.items) || '',
    showcase,
    updatedAt: new Date().toISOString(),
  };

  if (db) {
    await setDoc(doc(db, 'public_profiles', params.uid), payload);
  }
  return payload;
}

export async function unpublishPublicProfile(uid: string): Promise<void> {
  if (db) {
    await deleteDoc(doc(db, 'public_profiles', uid));
  }
}

export async function fetchPublicProfile(uid: string): Promise<PublicCollectorProfile | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'public_profiles', uid));
  if (!snap.exists()) return null;
  const data = snap.data() as PublicCollectorProfile;
  return data.isPublic ? data : null;
}
