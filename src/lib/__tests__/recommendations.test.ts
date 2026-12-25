import { describe, expect, it } from 'vitest';
import { generateLayeringIdeas, pickScentOfTheDay } from '../recommendations';
import type { CatalogPerfume, UserPerfume } from '../../types/perfume';

const sampleCatalog: CatalogPerfume[] = [
  {
    id: 'le-labo-santal-33',
    brand: 'Le Labo',
    name: 'Santal 33',
    region: 'Eropa',
    country: 'Prancis',
    concentration: 'Eau de Parfum',
    aromaFamily: 'Woody',
    aromaTags: ['Woody', 'Amber'],
    topNotes: ['Kapulaga'],
    middleNotes: ['Iris'],
    baseNotes: ['Sandalwood'],
    longevityScore: 9,
    longevityLabel: '10-12 Jam',
    sillageScore: 8,
    sillageLabel: 'Kuat',
    moments: { siang: true, malam: true, indoor: true, outdoor: true },
    weatherTags: ['Formal', 'Hangout'],
    description: 'Kayu cendana ikonik.',
    imageUrl: '/images/bottles/amber-warm.png',
  },
  {
    id: 'mfk-aqua-universalis-forte',
    brand: 'Maison Francis Kurkdjian',
    name: 'Aqua Universalis Forte',
    region: 'Eropa',
    country: 'Prancis',
    concentration: 'Eau de Parfum',
    aromaFamily: 'Fresh',
    aromaTags: ['Fresh', 'Citrus'],
    topNotes: ['Bergamot', 'Lemon Amalfi'],
    middleNotes: ['Melati Mesir'],
    baseNotes: ['White Musk'],
    longevityScore: 8,
    longevityLabel: '8-10 Jam',
    sillageScore: 7,
    sillageLabel: 'Moderat',
    moments: { siang: true, malam: false, indoor: true, outdoor: true },
    weatherTags: ['Panas', 'Hangout'],
    description: 'Segar citrus bersih.',
    imageUrl: '/images/bottles/fresh-clear.png',
  },
];

const userReadyA: UserPerfume = {
  ...sampleCatalog[0],
  id: 'u1',
  volumeMl: 100,
  batchCode: '#24A09',
  status: 'siap_pakai',
  macerationStartDate: '2026-10-01',
  macerationTargetDays: 30,
  personalReview: '',
  createdAt: '2026-10-01',
  updatedAt: '2026-10-01',
};

const userReadyB: UserPerfume = {
  ...sampleCatalog[1],
  id: 'u2',
  volumeMl: 70,
  batchCode: '#25B12',
  status: 'siap_pakai',
  macerationStartDate: '2026-10-01',
  macerationTargetDays: 30,
  personalReview: '',
  createdAt: '2026-10-01',
  updatedAt: '2026-10-01',
};

describe('pickScentOfTheDay', () => {
  it('picks matching ready perfume from user collection', () => {
    const rec = pickScentOfTheDay([userReadyA, userReadyB], sampleCatalog, 'Panas', { randomFn: () => 0 });
    expect(rec?.perfume.id).toBe('u2');
    expect(rec?.perfume.inCollection).toBe(true);
    expect(rec?.readyCount).toBe(2);
  });

  it('avoids repeating excludeId when multiple perfumes match', () => {
    const rec = pickScentOfTheDay([userReadyA, userReadyB], sampleCatalog, 'Hangout', {
      excludeId: 'u1',
      randomFn: () => 0,
    });
    expect(rec?.perfume.id).toBe('u2');
  });

  it('falls back to master catalog when collection is empty', () => {
    const rec = pickScentOfTheDay([], sampleCatalog, 'Panas', { randomFn: () => 0 });
    expect(rec?.perfume.id).toBe('mfk-aqua-universalis-forte');
    expect(rec?.perfume.inCollection).toBe(false);
    expect(rec?.readyCount).toBe(0);
  });
});

describe('generateLayeringIdeas', () => {
  it('returns 3 curated layering cards even when collection is empty', () => {
    const pairs = generateLayeringIdeas([], sampleCatalog);
    expect(pairs).toHaveLength(3);
    expect(pairs[0].categoryTitle).toBe('MALAM & ELEGAN');
  });
});
