import { describe, expect, it } from 'vitest';
import { MASTER_PERFUME_CATALOG } from '../perfumeCatalog';

describe('MASTER_PERFUME_CATALOG', () => {
  it('contains at least 120 real perfumes across all 4 regions', () => {
    expect(MASTER_PERFUME_CATALOG.length).toBeGreaterThanOrEqual(120);

    const byRegion = MASTER_PERFUME_CATALOG.reduce<Record<string, number>>((acc, item) => {
      acc[item.region] = (acc[item.region] ?? 0) + 1;
      return acc;
    }, {});

    expect(byRegion['Timur Tengah']).toBeGreaterThanOrEqual(30);
    expect(byRegion['Eropa']).toBeGreaterThanOrEqual(45);
    expect(byRegion['Indonesia']).toBeGreaterThanOrEqual(30);
    expect(byRegion['Lainnya']).toBeGreaterThanOrEqual(10);
  });

  it('has unique IDs and non-empty notes and descriptions', () => {
    const ids = new Set(MASTER_PERFUME_CATALOG.map((p) => p.id));
    expect(ids.size).toBe(MASTER_PERFUME_CATALOG.length);

    for (const perfume of MASTER_PERFUME_CATALOG) {
      expect(perfume.brand.length).toBeGreaterThan(0);
      expect(perfume.name.length).toBeGreaterThan(0);
      expect(perfume.topNotes.length).toBeGreaterThan(0);
      expect(perfume.middleNotes.length).toBeGreaterThan(0);
      expect(perfume.baseNotes.length).toBeGreaterThan(0);
      expect(perfume.imageUrl.startsWith('https://')).toBe(true);
    }
  });
});
