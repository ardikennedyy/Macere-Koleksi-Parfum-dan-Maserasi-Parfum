import type { MacerationProgress, PerfumeStatus, UserPerfume } from '../types/perfume';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const INDONESIAN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const INDONESIAN_MONTHS_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function parseDateOnly(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) {
    return new Date(NaN);
  }
  return new Date(Date.UTC(y, m - 1, d));
}

export function computeMacerationProgress(
  startDateIso: string,
  targetDays: number,
  status: PerfumeStatus,
  now: Date = new Date(),
): MacerationProgress {
  const safeTarget = Number.isFinite(targetDays) && targetDays > 0 ? Math.round(targetDays) : 0;
  const start = parseDateOnly(startDateIso);
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  const rawElapsed = Number.isNaN(start.getTime())
    ? 0
    : Math.floor((todayUtc - start.getTime()) / MS_PER_DAY);

  const elapsedDays = Math.max(0, rawElapsed);

  if (status === 'siap_pakai' || safeTarget === 0) {
    return {
      elapsedDays,
      targetDays: safeTarget,
      remainingDays: 0,
      percentage: 100,
      isReady: true,
    };
  }

  const remainingDays = Math.max(0, safeTarget - elapsedDays);
  const percentage = Math.min(100, Math.max(0, Math.round((elapsedDays / safeTarget) * 100)));
  const isReady = remainingDays === 0;

  return {
    elapsedDays,
    targetDays: safeTarget,
    remainingDays,
    percentage,
    isReady,
  };
}

export function formatIndonesianDate(isoDate: string, style: 'short' | 'long' = 'short'): string {
  const parsed = parseDateOnly(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate || '-';
  }
  const day = parsed.getUTCDate();
  const monthIndex = parsed.getUTCMonth();
  const year = parsed.getUTCFullYear();
  const months = style === 'long' ? INDONESIAN_MONTHS_LONG : INDONESIAN_MONTHS_SHORT;
  return `${day} ${months[monthIndex]} ${year}`;
}

export function sortByNearestCompletion(
  items: UserPerfume[],
  now: Date = new Date(),
): UserPerfume[] {
  return [...items].sort((a, b) => {
    const progA = computeMacerationProgress(a.macerationStartDate, a.macerationTargetDays, a.status, now);
    const progB = computeMacerationProgress(b.macerationStartDate, b.macerationTargetDays, b.status, now);

    // Macerating items first, ordered by smallest remaining days
    if (progA.isReady !== progB.isReady) {
      return progA.isReady ? 1 : -1;
    }
    if (!progA.isReady && !progB.isReady) {
      return progA.remainingDays - progB.remainingDays;
    }
    // Both ready: most recently updated first
    return b.updatedAt.localeCompare(a.updatedAt);
  });
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function estimateReadyDateIso(startDateIso: string, targetDays: number): string {
  const start = parseDateOnly(startDateIso);
  if (Number.isNaN(start.getTime())) return startDateIso;
  const safeDays = Number.isFinite(targetDays) && targetDays > 0 ? Math.round(targetDays) : 0;
  const target = new Date(start.getTime() + safeDays * MS_PER_DAY);
  const y = target.getUTCFullYear();
  const m = String(target.getUTCMonth() + 1).padStart(2, '0');
  const d = String(target.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMacerationPhaseTip(
  elapsedDays: number,
  isReady: boolean,
): { phase: string; tip: string } {
  if (isReady) {
    return {
      phase: 'Matang Sempurna',
      tip: 'Molekul aroma telah menyatu optimal. Simpan jauh dari cahaya langsung dan suhu panas.',
    };
  }
  if (elapsedDays <= 7) {
    return {
      phase: 'Fase Oksigenasi (Hari 1–7)',
      tip: 'Semprot 5–10× untuk memasukkan sedikit udara ke botol, lalu simpan tegak di lemari gelap.',
    };
  }
  if (elapsedDays <= 21) {
    return {
      phase: 'Fase Penyatuan (Hari 8–21)',
      tip: 'Alkohol pembuka mulai melunak dan middle notes perlahan tampil lebih halus.',
    };
  }
  return {
    phase: 'Fase Pendalaman (Hari 22+)',
    tip: 'Base notes semakin bulat dan longevity meningkat. Uji 1 semprot tiap pekan untuk memantau.',
  };
}
