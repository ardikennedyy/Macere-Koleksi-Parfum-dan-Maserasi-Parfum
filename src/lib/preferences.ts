export interface CollectorPreferences {
  defaultCity: string;
  defaultWhatsapp: string;
}

const DEFAULT_PREFS: CollectorPreferences = {
  defaultCity: 'Jakarta',
  defaultWhatsapp: '',
};

function storageKey(uid?: string | null): string {
  return `macere_collector_prefs_${uid || 'guest'}`;
}

export function loadCollectorPreferences(uid?: string | null): CollectorPreferences {
  try {
    const raw = localStorage.getItem(storageKey(uid));
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<CollectorPreferences>;
    return {
      defaultCity: typeof parsed.defaultCity === 'string' && parsed.defaultCity.trim()
        ? parsed.defaultCity
        : DEFAULT_PREFS.defaultCity,
      defaultWhatsapp: typeof parsed.defaultWhatsapp === 'string' ? parsed.defaultWhatsapp : '',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveCollectorPreferences(
  uid: string | null | undefined,
  prefs: CollectorPreferences,
): void {
  try {
    localStorage.setItem(storageKey(uid), JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}
