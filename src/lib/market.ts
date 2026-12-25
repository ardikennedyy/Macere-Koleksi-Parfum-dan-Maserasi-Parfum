import type { ListingCondition, MarketListing } from '../types/perfume';

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  return 'Rp ' + safe.toLocaleString('id-ID');
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function conditionLabel(condition: ListingCondition): string {
  switch (condition) {
    case 'baru':
      return 'Baru / BNIB';
    case 'preloved':
      return 'Preloved';
    case 'decant':
      return 'Decant';
  }
}

export function buildWhatsappBuyUrl(listing: MarketListing): string {
  const phone = normalizeWhatsappNumber(listing.whatsapp);
  const details = `${listing.brand} ${listing.name} (${conditionLabel(listing.condition)}, ${listing.volumeMl} ml${
    listing.condition === 'preloved' ? `, sisa ~${listing.fillLevelPercent}%` : ''
  })`;
  const message = `Halo ${listing.sellerName}, saya tertarik membeli ${details} di Bursa Maceré seharga ${formatRupiah(listing.priceIdr)}. Apakah masih tersedia?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
