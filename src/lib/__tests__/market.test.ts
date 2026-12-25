import { describe, expect, it } from 'vitest';
import { buildWhatsappBuyUrl, formatRupiah, normalizeWhatsappNumber } from '../market';
import type { MarketListing } from '../../types/perfume';

describe('market utils', () => {
  it('formats Rupiah cleanly', () => {
    expect(formatRupiah(550000)).toBe('Rp 550.000');
    expect(formatRupiah(0)).toBe('Rp 0');
  });

  it('normalizes Indonesian phone numbers to 62 format', () => {
    expect(normalizeWhatsappNumber('0812-3456-7890')).toBe('6281234567890');
    expect(normalizeWhatsappNumber('+62 812 3456 7890')).toBe('6281234567890');
    expect(normalizeWhatsappNumber('81234567890')).toBe('6281234567890');
  });

  it('builds encoded WhatsApp checkout URL with listing details', () => {
    const sample: MarketListing = {
      id: 'l1',
      sellerUid: 'u1',
      sellerName: 'Ardi',
      whatsapp: '081234567890',
      city: 'Jakarta',
      brand: 'Afnan',
      name: 'Turathi Blue',
      region: 'Timur Tengah',
      concentration: 'Eau de Parfum',
      aromaFamily: 'Fresh',
      aromaTags: ['Fresh', 'Citrus'],
      imageUrl: 'https://fimgs.net/mdimg/perfume/375x500.70839.jpg',
      condition: 'preloved',
      volumeMl: 90,
      fillLevelPercent: 85,
      priceIdr: 450000,
      note: 'Fullset box',
      status: 'tersedia',
      createdAt: '2026-12-25T00:00:00Z',
      updatedAt: '2026-12-25T00:00:00Z',
    };

    const url = buildWhatsappBuyUrl(sample);
    expect(url.startsWith('https://wa.me/6281234567890?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('Afnan Turathi Blue');
    expect(decodeURIComponent(url)).toContain('Rp 450.000');
  });
});
