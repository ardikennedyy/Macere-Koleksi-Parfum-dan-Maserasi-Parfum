import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { computeMacerationProgress } from '../lib/maceration';
import type { UserPerfume } from '../types/perfume';

interface MacerationBannerProps {
  items: UserPerfume[];
  onMarkReady: (id: string) => Promise<void>;
}

export function MacerationBanner({ items, onMarkReady }: MacerationBannerProps) {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  // Bottles still tagged 'maserasi' whose countdown has reached 100%
  const newlyMature = useMemo(() => {
    return items.filter((item) => {
      if (item.status !== 'maserasi') return false;
      if (dismissedIds.includes(item.id)) return false;
      const prog = computeMacerationProgress(
        item.macerationStartDate,
        item.macerationTargetDays,
        item.status,
      );
      return prog.isReady;
    });
  }, [items, dismissedIds]);

  const current = newlyMature[0];
  if (!current) return null;

  async function handleConfirm() {
    setConfirmingId(current.id);
    try {
      await onMarkReady(current.id);
    } finally {
      setConfirmingId(null);
    }
  }

  return (
    <div
      role="status"
      className="animate-editorial border-b border-[#E5CDB6] bg-[#FBF3E8]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#A84A14]" />
          <p className="text-[#3B3530]">
            <strong className="font-semibold text-[#1C1917]">
              {current.brand} — {current.name}
            </strong>{' '}
            telah mencapai target maserasi {current.macerationTargetDays} hari dan siap diuji
            aromanya.
            {newlyMature.length > 1 && (
              <span className="ml-1.5 text-[#A84A14]">
                (+{newlyMature.length - 1} botol lainnya)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to={`/parfum/${current.id}`}
            className="font-medium text-[#A84A14] hover:underline"
          >
            Lihat Detail
          </Link>
          <button
            type="button"
            disabled={confirmingId === current.id}
            onClick={() => void handleConfirm()}
            className="tactile-press inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#1B6B42] disabled:opacity-60 cursor-pointer"
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            <span>{confirmingId === current.id ? 'Menyimpan...' : 'Tandai Siap Pakai'}</span>
          </button>
          <button
            type="button"
            onClick={() => setDismissedIds((prev) => [...prev, current.id])}
            aria-label="Tutup pengingat"
            className="rounded-full p-1 text-[#7A7168] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
