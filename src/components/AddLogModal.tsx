import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { getTodayIsoDate } from '../lib/maceration';
import type { MacerationLog } from '../types/perfume';

interface AddLogModalProps {
  open: boolean;
  onClose: () => void;
  defaultDayNumber: number;
  perfumeName: string;
  onSubmit: (entry: Omit<MacerationLog, 'id' | 'createdAt'>) => Promise<void>;
}

export function AddLogModal({
  open,
  onClose,
  defaultDayNumber,
  perfumeName,
  onSubmit,
}: AddLogModalProps) {
  const [dayNumber, setDayNumber] = useState(Math.max(1, defaultDayNumber));
  const [title, setTitle] = useState('Perkembangan Aroma');
  const [note, setNote] = useState('');
  const [loggedAt, setLoggedAt] = useState(getTodayIsoDate());
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDayNumber(Math.max(1, defaultDayNumber));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, defaultDayNumber, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!note.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        dayNumber: Math.max(1, Number(dayNumber) || 1),
        title: title.trim() || 'Catatan Maserasi',
        note: note.trim(),
        loggedAt,
      });
      setNote('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-log-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-editorial w-full max-w-lg overflow-hidden rounded-2xl border border-[#E5DDD2] bg-[#FAF8F5] shadow-[0_24px_60px_-20px_rgba(28,25,23,0.35)]">
        <div className="flex items-start justify-between border-b border-[#E5DDD2] bg-white px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              JURNAL MASERASI
            </p>
            <h3 id="add-log-title" className="mt-1 font-serif text-2xl font-medium text-[#1C1917]">
              {perfumeName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="rounded-full p-2 text-[#5E564E] transition-colors hover:bg-[#F5F1EA] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="log-day" className="mb-1.5 block text-xs font-medium text-[#44403C]">
                Hari ke-
              </label>
              <input
                id="log-day"
                type="number"
                min={1}
                value={dayNumber}
                onChange={(e) => setDayNumber(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] transition-colors focus:border-[#A84A14]"
              />
            </div>
            <div>
              <label htmlFor="log-date" className="mb-1.5 block text-xs font-medium text-[#44403C]">
                Tanggal
              </label>
              <input
                id="log-date"
                type="date"
                value={loggedAt}
                onChange={(e) => setLoggedAt(e.target.value)}
                className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] transition-colors focus:border-[#A84A14]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="log-phase" className="mb-1.5 block text-xs font-medium text-[#44403C]">
              Judul Fase
            </label>
            <input
              id="log-phase"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mis. Fase Penyatuan / Minggu ke-3 / Matang Sempurna"
              className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder-[#7A7168] transition-colors focus:border-[#A84A14]"
            />
          </div>

          <div>
            <label htmlFor="log-note" className="mb-1.5 block text-xs font-medium text-[#44403C]">
              Catatan Perkembangan Aroma *
            </label>
            <textarea
              id="log-note"
              rows={3}
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ceritakan perubahan pembukaan alkohol, kehalusan middle notes, atau ketahanan..."
              className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder-[#7A7168] transition-colors focus:border-[#A84A14]"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#ECE6DD] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DDD5C9] bg-white px-4 py-2 text-xs font-medium text-[#44403C] transition-colors hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Log'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
