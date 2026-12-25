import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import { computeMacerationProgress, formatIndonesianDate, getTodayIsoDate } from '../lib/maceration';
import { formatRupiah } from '../lib/market';
import { buildPerfumeReviewKey } from '../lib/reviews';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useMacerationLogs } from '../hooks/useMacerationLogs';
import { useCommunityReviews } from '../hooks/useCommunityReviews';
import { AddLogModal } from '../components/AddLogModal';
import { Reveal } from '../components/Reveal';
import type { UserPerfume } from '../types/perfume';

interface PerfumeDetailPageProps {
  items: UserPerfume[];
  loading: boolean;
  onUpdatePerfume: (id: string, updates: Partial<Omit<UserPerfume, 'id'>>) => Promise<void>;
  onDeletePerfume: (id: string) => Promise<void>;
  onOpenAddModal: () => void;
  onSellPerfume?: (perfume: UserPerfume) => void;
}

export function PerfumeDetailPage({
  items,
  loading,
  onUpdatePerfume,
  onDeletePerfume,
  onOpenAddModal,
  onSellPerfume,
}: PerfumeDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const perfume = id ? items.find((p) => p.id === id) : items[0];
  const { logs, addLog } = useMacerationLogs(perfume?.id);
  const reviewKey = perfume
    ? buildPerfumeReviewKey(perfume.catalogId, perfume.brand, perfume.name)
    : undefined;
  const {
    reviews: communityReviews,
    addReview: addCommunityReview,
    deleteReview: deleteCommunityReview,
  } = useCommunityReviews(reviewKey);

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(false);
  const [reviewDraft, setReviewDraft] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [loggingWear, setLoggingWear] = useState(false);
  const [fillDraft, setFillDraft] = useState<number>(perfume?.fillLevelPercent ?? 100);
  const [priceDraft, setPriceDraft] = useState<string>(
    perfume?.purchasePriceIdr ? String(perfume.purchasePriceIdr) : '',
  );
  const [savingPrice, setSavingPrice] = useState(false);
  const [communityRating, setCommunityRating] = useState(5);
  const [communityComment, setCommunityComment] = useState('');
  const [postingCommunityReview, setPostingCommunityReview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setFillDraft(perfume?.fillLevelPercent ?? 100);
    setPriceDraft(perfume?.purchasePriceIdr ? String(perfume.purchasePriceIdr) : '');
  }, [perfume?.id, perfume?.fillLevelPercent, perfume?.purchasePriceIdr]);

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !perfume) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        void onUpdatePerfume(perfume.id, { imageUrl: dataUrl });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-[520px] animate-pulse rounded-2xl border border-[#E7E0D6] bg-white" />
      </main>
    );
  }

  if (!perfume) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-[#E7E0D6] bg-white p-8 sm:flex-row sm:items-center sm:p-11">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              DETAIL PARFUM
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#1E1B18]">
              Belum ada botol yang dipilih.
            </h1>
            <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-[#6E665E]">
              Tambahkan parfum ke koleksi terlebih dahulu untuk membuka arsip piramida aroma,
              performa, dan log maserasinya.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="rounded-full border border-[#DDD5C9] px-5 py-2.5 text-[13px] font-medium text-[#4A433D] transition-colors hover:border-[#1E1B18] hover:text-[#1E1B18]"
            >
              Ke Koleksi
            </Link>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 rounded-full bg-[#1E1B18] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#A84A14] cursor-pointer"
            >
              <span>Tambah Parfum</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </main>
    );
  }

  const progress = computeMacerationProgress(
    perfume.macerationStartDate,
    perfume.macerationTargetDays,
    perfume.status,
  );

  async function handleSaveReview() {
    if (!perfume) return;
    setSavingReview(true);
    try {
      await onUpdatePerfume(perfume.id, { personalReview: reviewDraft.trim() });
      setEditingReview(false);
    } finally {
      setSavingReview(false);
    }
  }

  async function handleToggleReady() {
    if (!perfume) return;
    const nextStatus = progress.isReady ? 'maserasi' : 'siap_pakai';
    await onUpdatePerfume(perfume.id, {
      status: nextStatus,
      macerationTargetDays:
        nextStatus === 'maserasi' && perfume.macerationTargetDays <= 0
          ? 30
          : perfume.macerationTargetDays,
    });
  }

  async function handleDelete() {
    if (!perfume) return;
    const confirmed = window.confirm(`Hapus "${perfume.brand} — ${perfume.name}" dari koleksi?`);
    if (!confirmed) return;
    await onDeletePerfume(perfume.id);
    navigate('/');
  }

  const todayIso = getTodayIsoDate();
  const wornToday = perfume.lastWornDate === todayIso;
  const wearCount = perfume.wearCount ?? 0;
  const fillPercent = fillDraft;
  const remainingMl = Math.round((perfume.volumeMl * fillPercent) / 100);
  const estimatedSprays = remainingMl * 10;

  async function handleWearToday() {
    if (!perfume || wornToday) return;
    setLoggingWear(true);
    try {
      const nextHistory = Array.from(new Set([...(perfume.wearHistory ?? []), todayIso])).slice(-365);
      await onUpdatePerfume(perfume.id, {
        wearCount: wearCount + 1,
        lastWornDate: todayIso,
        wearHistory: nextHistory,
      });
      showToast('Pemakaian hari ini dicatat ke Scent Calendar.');
    } finally {
      setLoggingWear(false);
    }
  }

  async function handleSetRating(stars: number) {
    if (!perfume) return;
    await onUpdatePerfume(perfume.id, { personalRating: stars });
    showToast(`Rating pribadi diperbarui: ${stars}/5 bintang.`);
  }

  async function handleSavePurchasePrice() {
    if (!perfume) return;
    const numeric = priceDraft.trim() ? Number(priceDraft) : 0;
    if (!Number.isFinite(numeric) || numeric < 0) return;
    setSavingPrice(true);
    try {
      await onUpdatePerfume(perfume.id, { purchasePriceIdr: Math.round(numeric) });
      showToast(
        numeric > 0
          ? `Harga beli dicatat (${formatRupiah(numeric)}).`
          : 'Catatan harga beli dikosongkan.',
      );
    } finally {
      setSavingPrice(false);
    }
  }

  async function commitFillLevel(nextPercent: number) {
    if (!perfume) return;
    const clamped = Math.min(100, Math.max(0, Math.round(nextPercent)));
    setFillDraft(clamped);
    await onUpdatePerfume(perfume.id, { fillLevelPercent: clamped });
  }

  async function handlePostCommunityReview(e: FormEvent) {
    e.preventDefault();
    if (!perfume || !communityComment.trim()) return;
    setPostingCommunityReview(true);
    try {
      await addCommunityReview({
        brand: perfume.brand,
        name: perfume.name,
        rating: communityRating,
        comment: communityComment,
      });
      setCommunityComment('');
      showToast('Ulasan komunitas Anda dipublikasikan.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal mengirim ulasan.', 'info');
    } finally {
      setPostingCommunityReview(false);
    }
  }

  const communityAvg =
    communityReviews.length > 0
      ? (
          communityReviews.reduce((sum, r) => sum + r.rating, 0) / communityReviews.length
        ).toFixed(1)
      : null;

  const pyramidTiers = [
    { index: '01', label: 'TOP NOTES', timing: '0 – 15 menit', notes: perfume.topNotes },
    { index: '02', label: 'MIDDLE NOTES', timing: '15 menit – 3 jam', notes: perfume.middleNotes },
    { index: '03', label: 'BASE NOTES', timing: '3 – 12+ jam', notes: perfume.baseNotes },
  ];

  const moments = [
    { label: 'Siang', sub: 'Cerah & harian', active: perfume.moments.siang },
    { label: 'Malam', sub: 'Intim & formal', active: perfume.moments.malam },
    { label: 'Indoor', sub: 'Ruang ber-AC', active: perfume.moments.indoor },
    { label: 'Outdoor', sub: 'Ruang terbuka', active: perfume.moments.outdoor },
  ];

  return (
    <main className="animate-editorial mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Editorial Top Sub-bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E0D6] pb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[13px] text-[#6E665E] transition-colors hover:text-[#1E1B18]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Koleksi</span>
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[11px] font-medium tracking-[0.18em] text-[#8E857B] uppercase">
            BATCH {perfume.batchCode || '#001'}
          </span>
          <span className="h-3.5 w-px bg-[#E7E0D6]" />
          {onSellPerfume && (
            <>
              <button
                type="button"
                onClick={() => onSellPerfume(perfume)}
                className="text-[12.5px] font-medium text-[#A84A14] transition-colors hover:text-[#1C1917] cursor-pointer"
              >
                Jual di Bursa
              </button>
              <span className="h-3.5 w-px bg-[#E7E0D6]" />
            </>
          )}
          <button
            type="button"
            onClick={() => void handleToggleReady()}
            className="text-[12.5px] font-medium text-[#4A433D] transition-colors hover:text-[#A84A14] cursor-pointer"
          >
            {progress.isReady ? 'Tandai Maserasi' : 'Tandai Siap Pakai'}
          </button>
          <button
            type="button"
            onClick={() => void handleDelete()}
            title="Hapus parfum"
            className="inline-flex items-center gap-1 text-[12px] text-[#9A9086] transition-colors hover:text-red-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Asymmetric Monograph Layout */}
      <div className="mt-7 grid gap-7 lg:grid-cols-12">
        {/* Left: Museum Bottle Dossier */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-[#E7E0D6] bg-white p-5 sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              {progress.isReady ? (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.18em] text-[#1F7A4C] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1F7A4C]" />
                  Siap Pakai
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.18em] text-[#A84A14] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />
                  Maserasi • {progress.percentage}%
                </span>
              )}
              <span className="text-xs tabular-nums text-[#7A7168]">{perfume.volumeMl} ml</span>
            </div>

            <div className="group relative mt-5 flex h-72 items-center justify-center overflow-hidden rounded-xl border border-[#EFEAE2] bg-white p-6">
              <div className="flex h-56 w-48 items-center justify-center overflow-hidden rounded-md">
                <img
                  src={perfume.imageUrl}
                  alt={`${perfume.brand} ${perfume.name}`}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/images/bottles/amber-warm.jpg';
                  }}
                />
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoUpload(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-[#E7E0D6] bg-white/95 px-3 py-1.5 text-[11.5px] font-medium text-[#3B3530] backdrop-blur-xs transition-colors hover:border-[#1E1B18] hover:text-[#1E1B18] cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Upload Foto Asli</span>
              </button>
            </div>

            <div className="mt-6">
              <p className="text-[10.5px] font-semibold tracking-[0.2em] text-[#8E857B] uppercase">
                {perfume.brand}
              </p>
              <h1 className="mt-1.5 font-serif text-3xl font-medium leading-tight tracking-[-0.015em] text-[#1E1B18]">
                {perfume.name}
              </h1>

              <p className="mt-3 text-[12.5px] text-[#6E665E]">
                {perfume.concentration}
                <span className="mx-2 text-[#D6CEC2]">•</span>
                {perfume.region}
                {perfume.country ? ` (${perfume.country})` : ''}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 divide-x divide-[#EFEAE2] border-t border-[#EFEAE2] pt-5">
              <div className="pr-4">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                  USIA MASERASI
                </p>
                <p className="mt-1 font-serif text-xl font-medium tabular-nums text-[#1E1B18]">
                  {progress.elapsedDays}{' '}
                  <span className="font-sans text-xs font-normal text-[#7A7168]">Hari</span>
                </p>
              </div>
              <div className="pl-5 text-right">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                  DIBUKA SEJAK
                </p>
                <p className="mt-1 font-serif text-xl font-medium text-[#1E1B18]">
                  {formatIndonesianDate(perfume.macerationStartDate, 'short')}
                </p>
              </div>
            </div>

            {/* Wear Today & Fill Level Controls */}
            <div className="mt-5 space-y-4 border-t border-[#EFEAE2] pt-5">
              {/* 1-Click Wear Today */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                    RIWAYAT PEMAKAIAN
                  </p>
                  <p className="mt-0.5 text-xs text-[#5E564E]">
                    {wearCount > 0
                      ? `Dipakai ${wearCount}× • Terakhir ${formatIndonesianDate(perfume.lastWornDate || todayIso, 'short')}`
                      : 'Belum pernah dicatat pemakaiannya'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={wornToday || loggingWear}
                  onClick={() => void handleWearToday()}
                  className={`tactile-press inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:cursor-default ${
                    wornToday
                      ? 'bg-[#E8F5ED] text-[#1B6B42]'
                      : 'bg-[#1C1917] text-white hover:bg-[#A84A14]'
                  }`}
                >
                  {wornToday ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dipakai Hari Ini</span>
                    </>
                  ) : (
                    <span>{loggingWear ? 'Mencatat...' : 'Pakai Hari Ini'}</span>
                  )}
                </button>
              </div>

              {/* Fill Level Tracker */}
              <div className="rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                    Sisa Cairan Botol
                  </span>
                  <span className="font-medium tabular-nums text-[#1C1917]">
                    {fillPercent}%{' '}
                    <span className="font-normal text-[#5E564E]">
                      (~{remainingMl} ml · ±{estimatedSprays} semprot)
                    </span>
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  aria-label="Persentase sisa cairan botol"
                  value={fillPercent}
                  onChange={(e) => setFillDraft(Number(e.target.value))}
                  onPointerUp={() => void commitFillLevel(fillDraft)}
                  onKeyUp={() => void commitFillLevel(fillDraft)}
                  className="mt-2.5 w-full accent-[#A84A14] cursor-pointer"
                />

                <div className="mt-2 flex items-center justify-between gap-1">
                  {[100, 75, 50, 25, 10].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => void commitFillLevel(pct)}
                      className={`rounded-md px-2 py-0.5 text-[10.5px] tabular-nums transition-colors cursor-pointer ${
                        fillPercent === pct
                          ? 'bg-[#1C1917] font-medium text-white'
                          : 'text-[#5E564E] hover:bg-white hover:text-[#1C1917]'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Structured Editorial Monograph */}
        <div className="space-y-6 lg:col-span-7">
          {/* Piramida Aroma */}
          <Reveal>
          <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:p-7">
            <div className="flex items-end justify-between border-b border-[#EFEAE2] pb-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
                  STRUKTUR OLFAKTORI
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-[#1E1B18]">
                  Piramida Aroma
                </h2>
              </div>
              <span className="text-[11.5px] text-[#8E857B]">Evolusi semprotan ke dry-down</span>
            </div>

            <div className="divide-y divide-[#F2ECE3]">
              {pyramidTiers.map((tier) => (
                <div key={tier.index} className="py-5 first:pt-5 last:pb-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-serif text-xs italic text-[#A84A14]">{tier.index}</span>
                      <span className="text-[11px] font-semibold tracking-[0.18em] text-[#1E1B18] uppercase">
                        {tier.label}
                      </span>
                    </div>
                    <span className="text-[11.5px] tabular-nums text-[#8E857B]">{tier.timing}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tier.notes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full border border-[#EAE4DB] bg-[#FAF8F5] px-3 py-1 text-xs text-[#3B3530]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
          </Reveal>

          {/* Performa & Momen Side-by-Side */}
          <Reveal delayMs={80}>
          <div className="grid gap-6 sm:grid-cols-2">
            <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
                KARAKTER PERFORMA
              </p>
              <h2 className="mt-1 font-serif text-xl font-medium text-[#1E1B18]">Performa Aroma</h2>

              <div className="mt-6 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[#4A433D]">Ketahanan (Longevity)</span>
                    <span className="font-medium tabular-nums text-[#1E1B18]">
                      {perfume.longevityScore}/10{' '}
                      <span className="font-normal text-[#8E857B]">({perfume.longevityLabel})</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0EAE0]">
                    <div
                      className="h-full rounded-full bg-[#A84A14]"
                      style={{ width: `${perfume.longevityScore * 10}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[#4A433D]">Jejak Aroma (Sillage)</span>
                    <span className="font-medium tabular-nums text-[#1E1B18]">
                      {perfume.sillageScore}/10{' '}
                      <span className="font-normal text-[#8E857B]">({perfume.sillageLabel})</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0EAE0]">
                    <div
                      className="h-full rounded-full bg-[#1E1B18]"
                      style={{ width: `${perfume.sillageScore * 10}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6">
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
                REKOMENDASI PAKAI
              </p>
              <h2 className="mt-1 font-serif text-xl font-medium text-[#1E1B18]">
                Momen &amp; Suasana
              </h2>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {moments.map((m) => (
                  <div
                    key={m.label}
                    className={`rounded-lg border px-3.5 py-2.5 transition-colors ${
                      m.active
                        ? 'border-[#1C1917]/30 bg-white'
                        : 'border-[#F0EAE0] bg-[#FAF8F5] opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-medium ${
                          m.active ? 'text-[#1C1917]' : 'text-[#8E857B]'
                        }`}
                      >
                        {m.label}
                      </span>
                      {m.active && <Check className="h-3 w-3 text-[#A84A14]" />}
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-[#5E564E]">{m.sub}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
          </Reveal>

          {/* Ulasan Pribadi & Log Maserasi */}
          <Reveal delayMs={120}>
          <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#EFEAE2] pb-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
                  CATATAN KOLEKTOR
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-[#1E1B18]">
                  Ulasan Pribadi &amp; Log Maserasi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setLogModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1E1B18] px-4 py-1.5 text-xs font-medium text-[#1E1B18] transition-colors hover:bg-[#1E1B18] hover:text-white cursor-pointer"
              >
                <span>+ Catat Log Baru</span>
              </button>
            </div>

            {/* Personal Rating & Purchase Price Row */}
            <div className="mt-5 grid gap-4 border-b border-[#EFEAE2] pb-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                  Penilaian Pribadi
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (perfume.personalRating ?? 0) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => void handleSetRating(star)}
                        aria-label={`Beri nilai ${star} dari 5`}
                        className={`p-1 transition-colors cursor-pointer ${
                          active ? 'text-[#A84A14]' : 'text-[#D6CEC2] hover:text-[#A84A14]/70'
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${active ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                  <span className="ml-1.5 text-xs tabular-nums text-[#5E564E]">
                    {perfume.personalRating ? `${perfume.personalRating}/5` : 'Belum dinilai'}
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="purchase-price-input"
                  className="block text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase"
                >
                  Harga Beli (Rp · Opsional)
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="purchase-price-input"
                    type="text"
                    inputMode="numeric"
                    value={priceDraft}
                    onChange={(e) => setPriceDraft(e.target.value.replace(/\D/g, '').slice(0, 9))}
                    placeholder="Contoh: 450000"
                    className="w-full rounded-[6px] border border-[#DFD7CC] bg-[#FAF8F5] px-3 py-1.5 text-xs tabular-nums text-[#1C1917] placeholder-[#8E857B] focus:border-[#1C1917] focus:bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingPrice}
                    onClick={() => void handleSavePurchasePrice()}
                    className="shrink-0 rounded-[4px] border border-[#1C1917] px-3 py-1.5 text-[11px] font-medium text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    {savingPrice ? '...' : 'Simpan'}
                  </button>
                </div>
              </div>
            </div>

            {/* Editorial Pull-Quote Review */}
            <div className="mt-5 border-l-2 border-[#A84A14] bg-[#FAF8F5] py-4 pl-5 pr-4">
              {editingReview ? (
                <div className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={reviewDraft}
                    onChange={(e) => setReviewDraft(e.target.value)}
                    className="w-full rounded-lg border border-[#E7E0D6] bg-white p-2.5 text-sm text-[#1E1B18] outline-none focus:border-[#A84A14]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingReview(false)}
                      className="rounded-full border border-[#DDD5C9] px-3.5 py-1 text-xs text-[#575049] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      disabled={savingReview}
                      onClick={() => void handleSaveReview()}
                      className="rounded-full bg-[#1E1B18] px-4 py-1 text-xs font-medium text-white cursor-pointer"
                    >
                      {savingReview ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-4">
                  <p className="font-serif text-[15px] italic leading-relaxed text-[#3B3530]">
                    “{perfume.personalReview || perfume.description}”
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewDraft(perfume.personalReview || perfume.description);
                      setEditingReview(true);
                    }}
                    title="Edit ulasan pribadi"
                    className="shrink-0 rounded-full p-1.5 text-[#8E857B] transition-colors hover:bg-white hover:text-[#1E1B18] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Chronological Logs */}
            <div className="mt-7 space-y-6">
              {logs.length === 0 ? (
                <p className="py-4 text-xs text-[#8E857B]">
                  Belum ada catatan log maserasi. Klik &ldquo;+ Catat Log Baru&rdquo; untuk
                  merekam evolusi aroma botol ini.
                </p>
              ) : (
                logs.map((log, index) => (
                  <div key={log.id} className="flex gap-4">
                    <div className="flex flex-col items-center pt-1.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          index === 0 ? 'bg-[#A84A14]' : 'bg-[#D6CEC2]'
                        }`}
                      />
                      {index < logs.length - 1 && (
                        <span className="mt-2 w-px flex-1 bg-[#EFEAE2]" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-serif text-base font-medium text-[#1E1B18]">
                          Hari ke-{log.dayNumber} — {log.title}
                        </h3>
                        <span className="text-[11.5px] text-[#8E857B]">
                          {formatIndonesianDate(log.loggedAt, 'long')}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[#575049]">
                        {log.note}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          </Reveal>

          {/* Ulasan & Rating Komunitas */}
          <Reveal delayMs={140}>
          <section className="rounded-2xl border border-[#E7E0D6] bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#EFEAE2] pb-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
                  SUARA KOLEKTOR
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-[#1E1B18]">
                  Ulasan Komunitas
                </h2>
              </div>
              {communityAvg ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
                  <Star className="h-3.5 w-3.5 fill-[#A84A14] text-[#A84A14]" aria-hidden="true" />
                  <span className="tabular-nums">{communityAvg} / 5</span>
                  <span className="font-normal text-[#7A7168]">
                    ({communityReviews.length} ulasan)
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#7A7168]">Belum ada ulasan komunitas</span>
              )}
            </div>

            {/* Post Review Form */}
            <form onSubmit={(e) => void handlePostCommunityReview(e)} className="mt-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#5E564E]">
                  Bagikan kesan Anda untuk {perfume.name}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setCommunityRating(star)}
                      aria-label={`Rating komunitas ${star} dari 5`}
                      className={`p-0.5 cursor-pointer ${
                        communityRating >= star ? 'text-[#A84A14]' : 'text-[#D6CEC2]'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${communityRating >= star ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  maxLength={500}
                  value={communityComment}
                  onChange={(e) => setCommunityComment(e.target.value)}
                  placeholder="Tulis kesan aroma, ketahanan, atau tips pemakaian untuk kolektor lain..."
                  className="flex-1 rounded-[6px] border border-[#DFD7CC] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1C1917] placeholder-[#8E857B] focus:border-[#1C1917] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={postingCommunityReview || !communityComment.trim()}
                  className="tactile-press shrink-0 rounded-[4px] bg-[#1C1917] px-4 py-2 text-[11px] font-medium tracking-[0.14em] text-[#FAF8F5] uppercase hover:bg-[#A84A14] disabled:opacity-50 cursor-pointer"
                >
                  {postingCommunityReview ? 'Mengirim...' : 'Kirim Ulasan'}
                </button>
              </div>
            </form>

            {/* Reviews List */}
            {communityReviews.length > 0 && (
              <div className="mt-6 divide-y divide-[#F2ECE3]">
                {communityReviews.map((rev) => (
                  <div key={rev.id} className="py-4 first:pt-2 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#1C1917]">
                          {rev.authorName}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#A84A14]">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          {rev.rating}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] text-[#7A7168]">
                          {formatIndonesianDate(rev.createdAt.slice(0, 10), 'short')}
                        </span>
                        {user?.uid === rev.authorUid && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteCommunityReview(rev.id);
                              showToast('Ulasan Anda dihapus.', 'info');
                            }}
                            aria-label="Hapus ulasan Anda"
                            className="text-[#8E857B] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#44403C]">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
          </Reveal>
        </div>
      </div>

      <AddLogModal
        open={logModalOpen}
        onClose={() => setLogModalOpen(false)}
        defaultDayNumber={Math.max(1, progress.elapsedDays)}
        perfumeName={`${perfume.brand} — ${perfume.name}`}
        onSubmit={addLog}
      />
    </main>
  );
}
