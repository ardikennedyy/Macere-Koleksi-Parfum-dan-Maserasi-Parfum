import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Camera, RotateCcw, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { computeMacerationProgress } from '../lib/maceration';
import { normalizeWhatsappNumber } from '../lib/market';
import { loadCollectorPreferences, saveCollectorPreferences } from '../lib/preferences';
import type {
  CatalogPerfume,
  ListingCondition,
  MarketListing,
  UserPerfume,
} from '../types/perfume';

interface SellPerfumeModalProps {
  open: boolean;
  onClose: () => void;
  collection: UserPerfume[];
  catalog: CatalogPerfume[];
  initialUserPerfume?: UserPerfume | null;
  onSubmit: (
    input: Omit<MarketListing, 'id' | 'sellerUid' | 'sellerName' | 'status' | 'createdAt' | 'updatedAt'>,
  ) => Promise<string>;
}

function compressBottlePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File bukan gambar yang valid.'));
      img.onload = () => {
        const maxDim = 720;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser tidak mendukung pemrosesan gambar.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (dataUrl.length > 340000) {
          resolve(canvas.toDataURL('image/jpeg', 0.6));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function SellPerfumeModal({
  open,
  onClose,
  collection,
  catalog,
  initialUserPerfume,
  onSubmit,
}: SellPerfumeModalProps) {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [source, setSource] = useState<'collection' | 'catalog'>(
    collection.length > 0 ? 'collection' : 'catalog',
  );
  const [selectedId, setSelectedId] = useState('');
  const [condition, setCondition] = useState<ListingCondition>('preloved');
  const [volumeMl, setVolumeMl] = useState('100');
  const [fillLevelPercent, setFillLevelPercent] = useState('90');
  const [priceIdr, setPriceIdr] = useState('450000');
  const [city, setCity] = useState('Jakarta');
  const [whatsapp, setWhatsapp] = useState('');
  const [note, setNote] = useState('');
  const [customPhoto, setCustomPhoto] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    const prefs = loadCollectorPreferences(user?.uid);
    setCity(prefs.defaultCity);
    if (prefs.defaultWhatsapp) setWhatsapp(prefs.defaultWhatsapp);
    setCustomPhoto(null);
    setError(null);

    if (initialUserPerfume) {
      setSource('collection');
      setSelectedId(initialUserPerfume.id);
      setVolumeMl(String(initialUserPerfume.volumeMl));
      setFillLevelPercent(String(initialUserPerfume.fillLevelPercent ?? 100));
      setCondition('preloved');
    } else if (collection.length > 0) {
      setSource('collection');
      setSelectedId(collection[0].id);
      setVolumeMl(String(collection[0].volumeMl));
      setFillLevelPercent(String(collection[0].fillLevelPercent ?? 100));
    } else if (catalog.length > 0) {
      setSource('catalog');
      setSelectedId(catalog[0].id);
      setVolumeMl('100');
      setFillLevelPercent('100');
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, initialUserPerfume, collection, catalog, onClose, user?.uid]);

  const activePerfume = useMemo(() => {
    if (source === 'collection') {
      return collection.find((p) => p.id === selectedId) ?? collection[0] ?? null;
    }
    return catalog.find((c) => c.id === selectedId) ?? catalog[0] ?? null;
  }, [source, selectedId, collection, catalog]);

  if (!open) return null;

  function handleSelectChange(nextId: string) {
    setSelectedId(nextId);
    if (source === 'collection') {
      const found = collection.find((p) => p.id === nextId);
      if (found) {
        setVolumeMl(String(found.volumeMl));
        setFillLevelPercent(String(found.fillLevelPercent ?? 100));
      }
    }
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setUploadingPhoto(true);
    setError(null);
    try {
      const compressed = await compressBottlePhoto(file);
      setCustomPhoto(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto botol.');
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!activePerfume) return;

    const parsedPrice = Number(priceIdr);
    const parsedVolume = Number(volumeMl);
    const parsedFill = Number(fillLevelPercent);

    const normalizedWa = normalizeWhatsappNumber(whatsapp);
    if (normalizedWa.length < 10 || normalizedWa.length > 16) {
      setError('Masukkan nomor WhatsApp yang valid (contoh: 081234567890).');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 1000) {
      setError('Masukkan harga minimal Rp 1.000.');
      return;
    }
    if (!Number.isFinite(parsedVolume) || parsedVolume < 1) {
      setError('Masukkan volume botol yang valid (minimal 1 ml).');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const fromCol = source === 'collection' ? (activePerfume as UserPerfume) : null;
      const macerationDays = fromCol
        ? computeMacerationProgress(
            fromCol.macerationStartDate,
            fromCol.macerationTargetDays,
            fromCol.status,
          ).elapsedDays
        : undefined;

      await onSubmit({
        whatsapp: normalizedWa,
        city: city.trim() || 'Indonesia',
        brand: activePerfume.brand,
        name: activePerfume.name,
        region: activePerfume.region,
        concentration: activePerfume.concentration,
        aromaFamily: activePerfume.aromaFamily,
        aromaTags: activePerfume.aromaTags,
        imageUrl: customPhoto || activePerfume.imageUrl,
        condition,
        volumeMl: Math.max(1, Math.min(2000, Math.round(parsedVolume))),
        fillLevelPercent:
          condition === 'preloved'
            ? Math.max(1, Math.min(100, Math.round(parsedFill || 100)))
            : 100,
        ...(fromCol?.batchCode ? { batchCode: fromCol.batchCode } : {}),
        ...(typeof macerationDays === 'number' ? { macerationDays } : {}),
        priceIdr: Math.round(parsedPrice),
        note: note.trim() || 'Original, disimpan di ruangan sejuk dan gelap.',
      });
      saveCollectorPreferences(user?.uid, {
        defaultCity: city.trim() || 'Jakarta',
        defaultWhatsapp: whatsapp.trim(),
      });
      setNote('');
      setCustomPhoto(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mempublikasikan listing.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sell-perfume-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-editorial flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#E5DDD2] bg-[#FAF8F5]">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#E5DDD2] bg-white px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
              BURSA KOMUNITAS
            </p>
            <h2
              id="sell-perfume-title"
              className="mt-1 font-serif text-2xl font-medium text-[#1C1917]"
            >
              Pasang Iklan Jual Parfum
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="rounded-full p-1.5 text-[#5E564E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <p role="alert" className="border-l-2 border-[#B42318] bg-red-50/70 px-3.5 py-2 text-xs text-[#B42318]">
              {error}
            </p>
          )}

          {/* Source Switch */}
          {collection.length > 0 && (
            <div className="flex items-center gap-6 border-b border-[#E7E0D6]">
              <button
                type="button"
                onClick={() => {
                  setSource('collection');
                  setSelectedId(collection[0].id);
                  setVolumeMl(String(collection[0].volumeMl));
                  setFillLevelPercent(String(collection[0].fillLevelPercent ?? 100));
                }}
                className={`relative pb-2.5 text-xs transition-colors cursor-pointer ${
                  source === 'collection'
                    ? 'font-semibold text-[#1C1917]'
                    : 'text-[#5E564E] hover:text-[#1C1917]'
                }`}
              >
                Dari Koleksi Saya ({collection.length})
                {source === 'collection' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#A84A14]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSource('catalog');
                  if (catalog[0]) setSelectedId(catalog[0].id);
                }}
                className={`relative pb-2.5 text-xs transition-colors cursor-pointer ${
                  source === 'catalog'
                    ? 'font-semibold text-[#1C1917]'
                    : 'text-[#5E564E] hover:text-[#1C1917]'
                }`}
              >
                Dari Master Katalog ({catalog.length})
                {source === 'catalog' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#A84A14]" />
                )}
              </button>
            </div>
          )}

          {/* Perfume Selector + Real Bottle Photo Upload */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            {activePerfume && (
              <div className="flex flex-col items-center gap-1.5">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5DDD2] bg-white p-2">
                  <img
                    src={customPhoto || activePerfume.imageUrl}
                    alt={activePerfume.name}
                    className="h-full w-full object-contain"
                  />
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePhotoUpload(e)}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#A84A14] hover:text-[#1C1917] cursor-pointer"
                  >
                    <Camera className="h-3 w-3" aria-hidden="true" />
                    <span>{uploadingPhoto ? 'Memuat...' : customPhoto ? 'Ganti Foto' : 'Foto Asli'}</span>
                  </button>
                  {customPhoto && (
                    <button
                      type="button"
                      onClick={() => setCustomPhoto(null)}
                      title="Kembali ke foto katalog"
                      className="text-[#7A7168] hover:text-[#1C1917] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
            <div className="flex-1">
              <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                Pilih Parfum
              </label>
              <select
                value={selectedId}
                onChange={(e) => handleSelectChange(e.target.value)}
                className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2.5 text-sm text-[#1C1917] focus:border-[#1C1917]"
              >
                {source === 'collection'
                  ? collection.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.brand} — {p.name} ({p.volumeMl} ml)
                      </option>
                    ))
                  : catalog.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.brand} — {c.name} ({c.region})
                      </option>
                    ))}
              </select>
            </div>
          </div>

          {/* Condition Type */}
          <div>
            <p className="mb-2 text-[10.5px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
              Jenis Penjualan
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { key: 'baru' as const, label: 'Baru / BNIB', sub: 'Tersegel penuh' },
                { key: 'preloved' as const, label: 'Preloved', sub: 'Bekas pemakaian' },
                { key: 'decant' as const, label: 'Decant', sub: 'Share 5 / 10 ml' },
              ].map((opt) => {
                const active = condition === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setCondition(opt.key);
                      if (opt.key === 'decant') setVolumeMl('10');
                    }}
                    className={`tactile-press rounded-lg border px-3 py-2.5 text-left cursor-pointer ${
                      active
                        ? 'border-[#1C1917] bg-white text-[#1C1917]'
                        : 'border-[#E5DDD2] bg-[#FAF8F5] text-[#5E564E] hover:border-[#CFC5B8]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#1C1917]">{opt.label}</p>
                    <p className="mt-0.5 text-[10.5px] text-[#5E564E]">{opt.sub}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price, Volume, Fill Level */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                Harga (Rp) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="450000"
                value={priceIdr}
                onChange={(e) => setPriceIdr(e.target.value.replace(/\D/g, ''))}
                className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm tabular-nums text-[#1C1917] placeholder-[#9A9086] focus:border-[#1C1917]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                Volume (ml)
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="100"
                value={volumeMl}
                onChange={(e) => setVolumeMl(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm tabular-nums text-[#1C1917] placeholder-[#9A9086] focus:border-[#1C1917]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                Sisa Cairan (%)
              </label>
              <input
                type="text"
                inputMode="numeric"
                disabled={condition !== 'preloved'}
                placeholder="90"
                value={condition === 'preloved' ? fillLevelPercent : '100'}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 3);
                  if (digits === '' || Number(digits) <= 100) {
                    setFillLevelPercent(digits);
                  }
                }}
                className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm tabular-nums text-[#1C1917] placeholder-[#9A9086] focus:border-[#1C1917] disabled:bg-[#F5F1EA] disabled:text-[#7A7168]"
              />
            </div>
          </div>

          {/* City & WhatsApp */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                Kota / Lokasi *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Jakarta Selatan, Bandung, Surabaya..."
                className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917]"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                Nomor WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="081234567890"
                className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917]"
              />
            </div>
          </div>

          {/* Condition Note */}
          <div>
            <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
              Catatan Kondisi &amp; Kelengkapan
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Fullset box + batch code utuh, sudah dimaserasi 3 minggu, siap kirim bubble wrap tebal."
              className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm text-[#1C1917] placeholder-[#8E857B] focus:border-[#1C1917]"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-[#E5DDD2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[4px] border border-[#D6CEC2] bg-white px-4 py-2 text-xs font-medium text-[#44403C] hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="tactile-press rounded-[4px] bg-[#1C1917] px-6 py-2 text-[11.5px] font-medium tracking-[0.14em] text-[#FAF8F5] uppercase hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Mempublikasikan...' : 'Tayangkan di Bursa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
