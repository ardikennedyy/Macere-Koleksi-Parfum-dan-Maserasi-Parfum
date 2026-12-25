export function buildPerfumeReviewKey(
  catalogId: string | undefined,
  brand: string,
  name: string,
): string {
  if (catalogId && catalogId.trim()) return catalogId.trim().toLowerCase();
  const slug = `${brand} ${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return slug || 'custom-perfume';
}
