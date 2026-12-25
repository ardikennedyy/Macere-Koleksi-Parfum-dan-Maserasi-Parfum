import { describe, expect, it } from 'vitest';
import {
  computeMacerationProgress,
  estimateReadyDateIso,
  formatIndonesianDate,
  getMacerationPhaseTip,
  sortByNearestCompletion,
} from '../maceration';
import type { UserPerfume } from '../../types/perfume';

const fixedNow = new Date(Date.UTC(2026, 11, 25)); // 2026-12-25

describe('computeMacerationProgress', () => {
  it('computes elapsed days, remaining days, and percentage accurately', () => {
    const result = computeMacerationProgress('2026-12-11', 30, 'maserasi', fixedNow);
    expect(result).toEqual({
      elapsedDays: 14,
      targetDays: 30,
      remainingDays: 16,
      percentage: 47,
      isReady: false,
    });
  });

  it('clamps future start date to 0% without negative elapsed days', () => {
    const result = computeMacerationProgress('2026-12-30', 30, 'maserasi', fixedNow);
    expect(result.elapsedDays).toBe(0);
    expect(result.remainingDays).toBe(30);
    expect(result.percentage).toBe(0);
    expect(result.isReady).toBe(false);
  });

  it('marks ready at 100% when targetDays <= 0 or elapsed exceeds target', () => {
    const zeroTarget = computeMacerationProgress('2026-12-20', 0, 'maserasi', fixedNow);
    expect(zeroTarget.percentage).toBe(100);
    expect(zeroTarget.isReady).toBe(true);

    const exceeded = computeMacerationProgress('2026-11-01', 30, 'maserasi', fixedNow);
    expect(exceeded.percentage).toBe(100);
    expect(exceeded.remainingDays).toBe(0);
    expect(exceeded.isReady).toBe(true);
  });

  it('always returns ready when status is siap_pakai', () => {
    const result = computeMacerationProgress('2026-12-24', 30, 'siap_pakai', fixedNow);
    expect(result.isReady).toBe(true);
    expect(result.percentage).toBe(100);
    expect(result.remainingDays).toBe(0);
  });
});

describe('formatIndonesianDate', () => {
  it('formats short and long Indonesian dates', () => {
    expect(formatIndonesianDate('2024-10-12', 'short')).toBe('12 Okt 2024');
    expect(formatIndonesianDate('2025-01-12', 'long')).toBe('12 Januari 2025');
  });
});

describe('sortByNearestCompletion', () => {
  const basePerfume: Omit<UserPerfume, 'id' | 'macerationStartDate' | 'macerationTargetDays' | 'status'> = {
    brand: 'Test',
    name: 'Perfume',
    region: 'Eropa',
    country: 'Prancis',
    concentration: 'Eau de Parfum',
    volumeMl: 100,
    batchCode: '#1',
    aromaFamily: 'Woody',
    aromaTags: ['Woody'],
    topNotes: ['Bergamot'],
    middleNotes: ['Iris'],
    baseNotes: ['Sandalwood'],
    longevityScore: 8,
    longevityLabel: '8-10 Jam',
    sillageScore: 7,
    sillageLabel: 'Moderat',
    moments: { siang: true, malam: true, indoor: true, outdoor: false },
    weatherTags: ['Formal'],
    description: 'Desc',
    imageUrl: '/images/bottles/amber-warm.png',
    personalReview: '',
    createdAt: '2026-12-01',
    updatedAt: '2026-12-01',
  };

  it('places macerating items first sorted by smallest remaining days, then ready items', () => {
    const items: UserPerfume[] = [
      { ...basePerfume, id: 'ready', status: 'siap_pakai', macerationStartDate: '2026-10-01', macerationTargetDays: 30 },
      { ...basePerfume, id: 'long', status: 'maserasi', macerationStartDate: '2026-12-20', macerationTargetDays: 60 },
      { ...basePerfume, id: 'soon', status: 'maserasi', macerationStartDate: '2026-12-19', macerationTargetDays: 14 },
    ];

    const sorted = sortByNearestCompletion(items, fixedNow);
    expect(sorted.map((i) => i.id)).toEqual(['soon', 'long', 'ready']);
  });
});

describe('estimateReadyDateIso & getMacerationPhaseTip', () => {
  it('computes estimated ready date accurately across month/year boundary', () => {
    expect(estimateReadyDateIso('2026-12-25', 30)).toBe('2027-01-24');
    expect(estimateReadyDateIso('2026-12-25', 14)).toBe('2027-01-08');
  });

  it('returns phase guidance matching elapsed days and readiness', () => {
    expect(getMacerationPhaseTip(3, false).phase).toContain('Oksigenasi');
    expect(getMacerationPhaseTip(14, false).phase).toContain('Penyatuan');
    expect(getMacerationPhaseTip(28, false).phase).toContain('Pendalaman');
    expect(getMacerationPhaseTip(40, true).phase).toContain('Matang');
  });
});
