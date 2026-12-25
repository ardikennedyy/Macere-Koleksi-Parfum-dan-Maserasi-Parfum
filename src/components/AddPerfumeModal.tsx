import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { getTodayIsoDate } from '../lib/maceration';
import type {
  AromaFamily,
  CatalogPerfume,
  MacerationLog,
  PerfumeRegion,
  PerfumeStatus,
  UserPerfume,
  WeatherMood,
} from '../types/perfume';

interface AddPerfumeModalProps {
  open: boolean;
  onClose: () => void;
  catalog: CatalogPerfume[];
  initialPerfume?: CatalogPerfume | null;
  onAddToCollection: (
    perfume: Omit<UserPerfume, 'id' | 'createdAt' | 'updatedAt'>,
    initialLog?: Omit<MacerationLog, 'id' | 'createdAt'>,
  ) => Promise<string>;
  onAddToCatalog: (perfume: Omit<CatalogPerfume, 'id'>) => Promise<CatalogPerfume>;
}

const REGIONS: ('Semua' | PerfumeRegion)[] = [
  'Semua',
  'Timur Tengah',
  'Eropa',
  'Indonesia',
  'Lainnya',
];

const BOTTLE_PRESETS = [
  { label: 'Amber Hangat', url: '/images/bottles/amber-warm.jpg' },
  { label: 'Emas Madu', url: '/images/bottles/golden-honey.jpg' },
  { label: 'Bening Segar', url: '/images/bottles/fresh-clear.jpg' },
  { label: 'Kayu Gelap', url: '/images/bottles/dark-woody.jpg' },
  { label: 'Oud Royal', url: '/images/bottles/oud-royal.jpg' },
];

function sanitizeImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/images/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return '/images/bottles/amber-warm.jpg';
}

export function AddPerfumeModal({
  open,
  onClose,
  catalog,
  initialPerfume,
  onAddToCollection,
  onAddToCatalog,
}: AddPerfumeModalProps) {
  const [tab, setTab] = useState<'catalog' | 'custom'>('catalog');
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<'Semua' | PerfumeRegion>('Semua');
  const [selected, setSelected] = useState<CatalogPerfume | null>(null);

  useEffect(() => {
    if (open && initialPerfume) {
      setTab('catalog');
      setSelected(initialPerfume);
    }
  }, [open, initialPerfume]);

  const [volumeMl, setVolumeMl] = useState(100);
  const [batchCode, setBatchCode] = useState('#25A01');
  const [status, setStatus] = useState<PerfumeStatus>('maserasi');
  const [startDate, setStartDate] = useState(getTodayIsoDate());
  const [targetDays, setTargetDays] = useState(30);
  const [initialNote, setInitialNote] = useState('');

  const [customBrand, setCustomBrand] = useState('');
  const [customName, setCustomName] = useState('');
  const [customRegion, setCustomRegion] = useState<PerfumeRegion>('Indonesia');
  const [customCountry, setCustomCountry] = useState('Indonesia');
  const [customConcentration, setCustomConcentration] = useState('Eau de Parfum');
  const [customFamily, setCustomFamily] = useState<AromaFamily>('Woody');
  const [customTop, setCustomTop] = useState('Bergamot, Kapulaga');
  const [customMiddle, setCustomMiddle] = useState('Iris, Kayu Cendana');
  const [customBase, setCustomBase] = useState('Amber, Vanilla, Musk');
  const [customLongevity, setCustomLongevity] = useState(8);
  const [customSillage, setCustomSillage] = useState(7);
  const [customWeather, setCustomWeather] = useState<WeatherMood[]>(['Hangout', 'Formal']);
  const [customDesc, setCustomDesc] = useState('');
  const [customImage, setCustomImage] = useState('/images/bottles/amber-warm.jpg');
  const [saveToCatalog, setSaveToCatalog] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selected, tab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setError(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog.filter((item) => {
      if (region !== 'Semua' && item.region !== region) return false;
      if (!q) return true;
      const text = `${item.brand} ${item.name} ${item.country} ${item.aromaFamily} ${item.aromaTags.join(' ')} ${item.topNotes.join(' ')} ${item.baseNotes.join(' ')}`.toLowerCase();
      return text.includes(q);
    });
  }, [catalog, search, region]);

  if (!open) return null;

  function resetAndClose() {
    setSelected(null);
    setError(null);
    setInitialNote('');
    onClose();
  }

  function toggleWeather(mood: WeatherMood) {
    setCustomWeather((prev) =>
      prev.includes(mood) ? prev.filter((m) => m !== mood) : [...prev, mood],
    );
  }

  async function handleSubmitCatalog(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await onAddToCollection(
        {
          catalogId: selected.id,
          brand: selected.brand,
          name: selected.name,
          region: selected.region,
          country: selected.country,
          concentration: selected.concentration,
          volumeMl: Number(volumeMl) || 100,
          batchCode: batchCode.trim() || '#001',
          aromaFamily: selected.aromaFamily,
          aromaTags: selected.aromaTags,
          topNotes: selected.topNotes,
          middleNotes: selected.middleNotes,
          baseNotes: selected.baseNotes,
          longevityScore: selected.longevityScore,
          longevityLabel: selected.longevityLabel,
          sillageScore: selected.sillageScore,
          sillageLabel: selected.sillageLabel,
          moments: selected.moments,
          weatherTags: selected.weatherTags,
          description: selected.description,
          imageUrl: selected.imageUrl,
          status,
          macerationStartDate: startDate,
          macerationTargetDays: status === 'maserasi' ? Number(targetDays) || 30 : 0,
          personalReview: initialNote.trim() || selected.description,
        },
        initialNote.trim()
          ? {
              dayNumber: 1,
              title: status === 'maserasi' ? 'Semprotan Pertama' : 'Ditambahkan Siap Pakai',
              note: initialNote.trim(),
              loggedAt: startDate,
            }
          : undefined,
      );
      resetAndClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan parfum.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitCustom(e: FormEvent) {
    e.preventDefault();
    if (!customBrand.trim() || !customName.trim()) {
      setError('Nama brand dan nama parfum wajib diisi.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const splitNotes = (raw: string) =>
        raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      const topNotes = splitNotes(customTop);
      const middleNotes = splitNotes(customMiddle);
      const baseNotes = splitNotes(customBase);
      const weatherTags: WeatherMood[] =
        customWeather.length > 0 ? customWeather : ['Hangout'];

      const baseEntry: Omit<CatalogPerfume, 'id'> = {
        brand: customBrand.trim(),
        name: customName.trim(),
        region: customRegion,
        country: customCountry.trim() || customRegion,
        concentration: customConcentration,
        aromaFamily: customFamily,
        aromaTags: [customFamily, baseNotes[0] || 'Signature'],
        topNotes: topNotes.length ? topNotes : ['Bergamot'],
        middleNotes: middleNotes.length ? middleNotes : ['Floral'],
        baseNotes: baseNotes.length ? baseNotes : ['Musk'],
        longevityScore: customLongevity,
        longevityLabel:
          customLongevity >= 9 ? '10–12+ Jam' : customLongevity >= 7 ? '6–8 Jam' : '4–6 Jam',
        sillageScore: customSillage,
        sillageLabel: customSillage >= 8 ? 'Kuat' : customSillage >= 6 ? 'Moderat – Kuat' : 'Intim',
        moments: {
          siang: weatherTags.includes('Panas') || weatherTags.includes('Hangout'),
          malam: weatherTags.includes('Formal') || weatherTags.includes('Hujan'),
          indoor: true,
          outdoor: weatherTags.includes('Panas') || weatherTags.includes('Hangout'),
        },
        weatherTags,
        description:
          customDesc.trim() ||
          `Parfum ${customFamily.toLowerCase()} dari ${customBrand.trim()} dengan sentuhan ${(baseNotes[0] || 'kayu hangat').toLowerCase()}.`,
        imageUrl: sanitizeImageUrl(customImage),
      };

      let catalogId: string | undefined;
      if (saveToCatalog) {
        const saved = await onAddToCatalog(baseEntry);
        catalogId = saved.id;
      }

      await onAddToCollection(
        {
          ...baseEntry,
          catalogId,
          volumeMl: Number(volumeMl) || 100,
          batchCode: batchCode.trim() || '#CUSTOM',
          status,
          macerationStartDate: startDate,
          macerationTargetDays: status === 'maserasi' ? Number(targetDays) || 30 : 0,
          personalReview: initialNote.trim() || baseEntry.description,
        },
        initialNote.trim()
          ? {
              dayNumber: 1,
              title: status === 'maserasi' ? 'Semprotan Pertama' : 'Catatan Awal',
              note: initialNote.trim(),
              loggedAt: startDate,
            }
          : undefined,
      );
      resetAndClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan parfum kustom.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-perfume-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="animate-editorial flex h-[92vh] max-h-[820px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E5DDD2] bg-[#FAF8F5] shadow-[0_32px_80px_-24px_rgba(28,25,23,0.45)] sm:h-[88vh]">
        {/* Single Unified Boutique Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5DDD2] bg-white px-6 py-4 sm:px-8">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
              ARSIP PERFUMERI
            </p>
            <h2
              id="add-perfume-title"
              className="mt-0.5 font-serif text-2xl font-medium tracking-[-0.01em] text-[#1C1917]"
            >
              {tab === 'catalog'
                ? selected
                  ? 'Detail Botol Anda'
                  : 'Jelajahi Master Katalog'
                : 'Catat Parfum Kustom'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Sleek Editorial Segmented Switch */}
            <div className="inline-flex rounded-full border border-[#E5DDD2] bg-[#FAF8F5] p-0.5">
              <button
                type="button"
                onClick={() => {
                  setTab('catalog');
                  setError(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'catalog'
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#5E564E] hover:text-[#1C1917]'
                }`}
              >
                Katalog ({catalog.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('custom');
                  setSelected(null);
                  setError(null);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tab === 'custom'
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#5E564E] hover:text-[#1C1917]'
                }`}
              >
                Input Kustom
              </button>
            </div>

            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Tutup jendela"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DDD2] text-[#5E564E] transition-colors hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Sticky Search & Region Bar (only in Catalog Browse mode) */}
        {tab === 'catalog' && !selected && (
          <div className="border-b border-[#E5DDD2] bg-[#FAF8F5] px-6 py-3 sm:px-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex flex-1 items-center md:max-w-sm">
                <Search
                  className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#5E564E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari brand, parfum, atau notes..."
                  className="w-full border-b border-transparent bg-transparent py-1.5 pl-2.5 pr-6 text-[13px] text-[#1C1917] placeholder-[#7A7168] transition-colors focus:border-[#A84A14] focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-0 text-[#5E564E] hover:text-[#1C1917] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                {REGIONS.map((r) => {
                  const active = region === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRegion(r)}
                      className={`relative py-1 text-xs tracking-[0.01em] transition-colors cursor-pointer ${
                        active
                          ? 'font-semibold text-[#1C1917]'
                          : 'text-[#5E564E] hover:text-[#1C1917]'
                      }`}
                    >
                      {r}
                      {active && (
                        <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#A84A14]" />
                      )}
                    </button>
                  );
                })}
                <span className="hidden h-3.5 w-px bg-[#DFD7CC] sm:inline-block" />
                <span className="text-[11.5px] tabular-nums text-[#5E564E]">
                  {filteredCatalog.length} hasil
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Single Smooth Scrollable Content Area */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {tab === 'catalog' ? (
            !selected ? (
              filteredCatalog.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-serif text-2xl font-medium text-[#1C1917]">
                    Parfum tidak ditemukan di katalog
                  </p>
                  <p className="mt-1.5 text-xs text-[#5E564E]">
                    Coba kata kunci lain atau tambahkan sendiri lewat tab Input Kustom.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('custom')}
                    className="mt-4 rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-[#A84A14] cursor-pointer"
                  >
                    Buka Input Kustom
                  </button>
                </div>
              ) : (
                /* 3-Column Boutique Portrait Gallery Grid */
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {filteredCatalog.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(item)}
                      className="group flex flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C5B9AA] hover:shadow-[0_12px_28px_-18px_rgba(28,25,23,0.28)] cursor-pointer"
                    >
                      {/* Clean Gallery Stage */}
                      <div className="relative flex h-44 w-full items-center justify-center bg-white px-4 py-5 sm:h-48">
                        <div className="flex h-32 w-28 items-center justify-center overflow-hidden rounded-md sm:h-36 sm:w-32">
                          <img
                            src={item.imageUrl}
                            alt={`${item.brand} ${item.name}`}
                            loading="lazy"
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                '/images/bottles/amber-warm.jpg';
                            }}
                          />
                        </div>
                        <span className="absolute right-2.5 top-2.5 text-[9.5px] font-medium tracking-[0.14em] text-[#5E564E] uppercase">
                          {item.region}
                        </span>
                      </div>

                      {/* Quiet Editorial Label Footer */}
                      <div className="flex flex-1 flex-col justify-between border-t border-[#F2ECE3] bg-[#FCFBF9] p-3.5">
                        <div>
                          <p className="truncate text-[9.5px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                            {item.brand}
                          </p>
                          <p className="mt-0.5 line-clamp-1 font-serif text-[17px] font-medium leading-snug text-[#1C1917] transition-colors group-hover:text-[#A84A14]">
                            {item.name}
                          </p>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#5E564E]">
                          <span className="truncate">{item.aromaTags.join(' • ')}</span>
                          <span className="shrink-0 font-medium text-[#A84A14] opacity-0 transition-opacity group-hover:opacity-100">
                            Pilih →
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )
            ) : (
              /* Selected Perfume: Balanced 2-Column Boutique Dossier & Form */
              <form
                onSubmit={(e) => void handleSubmitCatalog(e)}
                className="animate-editorial grid items-start gap-6 lg:grid-cols-12"
              >
                {/* Left: Compact Gallery Dossier (fits cleanly without clipping) */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[#E7E0D6] bg-white p-5">
                    <div className="flex items-center justify-between border-b border-[#F2ECE3] pb-3">
                      <span className="text-[10px] font-semibold tracking-[0.18em] text-[#A84A14] uppercase">
                        {selected.region}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E564E] transition-colors hover:text-[#1C1917] cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ganti Parfum</span>
                      </button>
                    </div>

                    <div className="mt-4 flex h-52 items-center justify-center rounded-xl border border-[#F2ECE3] bg-white p-4">
                      <div className="flex h-44 w-36 items-center justify-center overflow-hidden rounded-md">
                        <img
                          src={selected.imageUrl}
                          alt={selected.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                        {selected.brand}
                      </p>
                      <h3 className="mt-0.5 font-serif text-[26px] font-medium leading-tight text-[#1C1917]">
                        {selected.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5E564E]">
                        {selected.concentration}
                        <span className="mx-1.5 text-[#D6CEC2]">•</span>
                        {selected.aromaTags.join(' • ')}
                      </p>

                      <div className="mt-4 border-t border-[#F2ECE3] pt-3.5">
                        <p className="text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                          Notes Utama
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {[...selected.topNotes.slice(0, 2), ...selected.baseNotes.slice(0, 2)].map(
                            (note) => (
                              <span
                                key={note}
                                className="rounded-full border border-[#EAE4DB] bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] text-[#44403C]"
                              >
                                {note}
                              </span>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Tailored Bottle & Maceration Controls */}
                <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
                  {/* 1. Status Segmented Cards (never truncates!) */}
                  <div>
                    <p className="mb-2 text-[10.5px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                      Status Botol
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setStatus('maserasi')}
                        className={`tactile-press flex items-center justify-between rounded-xl border px-4 py-3 text-left cursor-pointer ${
                          status === 'maserasi'
                            ? 'border-[#A84A14] bg-[#FBF2E6]/70 text-[#1C1917]'
                            : 'border-[#E5DDD2] bg-white text-[#5E564E] hover:border-[#CFC5B8]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#1C1917]">Sedang Maserasi</p>
                          <p className="mt-0.5 text-[11px] text-[#5E564E]">
                            Pantau progres pematangan
                          </p>
                        </div>
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                            status === 'maserasi' ? 'bg-[#A84A14]' : 'bg-[#DFD7CC]'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setStatus('siap_pakai')}
                        className={`tactile-press flex items-center justify-between rounded-xl border px-4 py-3 text-left cursor-pointer ${
                          status === 'siap_pakai'
                            ? 'border-[#1B6B42] bg-[#E8F5ED]/75 text-[#1C1917]'
                            : 'border-[#E5DDD2] bg-white text-[#5E564E] hover:border-[#CFC5B8]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#1C1917]">Siap Pakai</p>
                          <p className="mt-0.5 text-[11px] text-[#5E564E]">
                            Aroma sudah matang
                          </p>
                        </div>
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                            status === 'siap_pakai' ? 'bg-[#1B6B42]' : 'bg-[#DFD7CC]'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* 2. Volume (Quick Presets + Input) & Batch Code */}
                  <div className="grid gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                        Volume Botol (ml)
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[30, 50, 75, 100].map((ml) => (
                          <button
                            key={ml}
                            type="button"
                            onClick={() => setVolumeMl(ml)}
                            className={`rounded-lg border px-2.5 py-2 text-xs tabular-nums transition-colors cursor-pointer ${
                              volumeMl === ml
                                ? 'border-[#1C1917] bg-[#1C1917] font-medium text-white'
                                : 'border-[#E5DDD2] bg-white text-[#5E564E] hover:border-[#CFC5B8]'
                            }`}
                          >
                            {ml}
                          </button>
                        ))}
                        <input
                          type="number"
                          min={2}
                          max={1000}
                          aria-label="Volume kustom (ml)"
                          value={volumeMl}
                          onChange={(e) => setVolumeMl(Number(e.target.value))}
                          className="w-20 rounded-lg border border-[#E5DDD2] bg-white px-2.5 py-2 text-center text-xs tabular-nums text-[#1C1917] focus:border-[#A84A14]"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-5">
                      <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                        Kode Batch
                      </label>
                      <input
                        type="text"
                        value={batchCode}
                        onChange={(e) => setBatchCode(e.target.value)}
                        placeholder="#25A09"
                        className="w-full rounded-lg border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                      />
                    </div>
                  </div>

                  {/* 3. Date & Maceration Target Presets */}
                  <div className="grid gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                        {status === 'maserasi' ? 'Tanggal Mulai' : 'Tanggal Buka'}
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-lg border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                      />
                    </div>

                    <div className={`sm:col-span-7 ${status === 'siap_pakai' ? 'opacity-45' : ''}`}>
                      <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                        Target Maserasi (Hari)
                      </label>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[14, 30, 45, 60].map((days) => (
                          <button
                            key={days}
                            type="button"
                            disabled={status === 'siap_pakai'}
                            onClick={() => setTargetDays(days)}
                            className={`rounded-lg border px-2.5 py-2 text-xs tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed ${
                              targetDays === days && status === 'maserasi'
                                ? 'border-[#A84A14] bg-[#A84A14] font-medium text-white'
                                : 'border-[#E5DDD2] bg-white text-[#5E564E] hover:border-[#CFC5B8]'
                            }`}
                          >
                            {days}h
                          </button>
                        ))}
                        <input
                          type="number"
                          min={1}
                          max={365}
                          disabled={status === 'siap_pakai'}
                          aria-label="Target hari kustom"
                          value={targetDays}
                          onChange={(e) => setTargetDays(Number(e.target.value))}
                          className="w-16 rounded-lg border border-[#E5DDD2] bg-white px-2 py-2 text-center text-xs tabular-nums text-[#1C1917] focus:border-[#A84A14] disabled:bg-[#F5F1EA]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. First Impression Note */}
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                      Catatan Kesan Pertama <span className="font-normal text-[#7A7168]">(Opsional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={initialNote}
                      onChange={(e) => setInitialNote(e.target.value)}
                      placeholder="Contoh: Pembukaan masih terasa sedikit tajam, disimpan di lemari gelap untuk maserasi 30 hari."
                      className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-[#1C1917] placeholder-[#7A7168] focus:border-[#A84A14]"
                    />
                  </div>

                  {/* Action Footer */}
                  <div className="flex items-center justify-end gap-2.5 border-t border-[#E7E0D6] pt-4">
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="tactile-press rounded-full border border-[#DDD5C9] bg-white px-4 py-2 text-xs font-medium text-[#44403C] hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
                    >
                      Kembali
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="tactile-press rounded-full bg-[#1C1917] px-6 py-2 text-xs font-medium text-white hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
                    >
                      {submitting ? 'Menyimpan...' : 'Simpan ke Koleksi'}
                    </button>
                  </div>
                </div>
              </form>
            )
          ) : (
            /* Custom Perfume Entry Form */
            <form onSubmit={(e) => void handleSubmitCustom(e)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">Brand *</label>
                  <input
                    type="text"
                    required
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    placeholder="Mis. HMNS, Lattafa, Dior..."
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Nama Parfum *
                  </label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Mis. Oud Royal Extrait"
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">Kawasan</label>
                  <select
                    value={customRegion}
                    onChange={(e) => setCustomRegion(e.target.value as PerfumeRegion)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  >
                    <option value="Indonesia">Indonesia</option>
                    <option value="Timur Tengah">Timur Tengah</option>
                    <option value="Eropa">Eropa</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Konsentrasi
                  </label>
                  <select
                    value={customConcentration}
                    onChange={(e) => setCustomConcentration(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  >
                    <option>Extrait de Parfum</option>
                    <option>Eau de Parfum</option>
                    <option>Eau de Toilette</option>
                    <option>Cologne</option>
                    <option>Parfum Oil / Attar</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Keluarga Aroma
                  </label>
                  <select
                    value={customFamily}
                    onChange={(e) => setCustomFamily(e.target.value as AromaFamily)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  >
                    <option value="Woody">Woody</option>
                    <option value="Sweet">Sweet</option>
                    <option value="Fresh">Fresh</option>
                    <option value="Oriental">Oriental</option>
                    <option value="Floral">Floral</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Top Notes (pisah koma)
                  </label>
                  <input
                    type="text"
                    value={customTop}
                    onChange={(e) => setCustomTop(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Middle Notes
                  </label>
                  <input
                    type="text"
                    value={customMiddle}
                    onChange={(e) => setCustomMiddle(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Base Notes
                  </label>
                  <input
                    type="text"
                    value={customBase}
                    onChange={(e) => setCustomBase(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Volume (ml)
                  </label>
                  <input
                    type="number"
                    value={volumeMl}
                    onChange={(e) => setVolumeMl(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">Batch</label>
                  <input
                    type="text"
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PerfumeStatus)}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14]"
                  >
                    <option value="maserasi">Maserasi</option>
                    <option value="siap_pakai">Siap Pakai</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Target (Hari)
                  </label>
                  <input
                    type="number"
                    disabled={status === 'siap_pakai'}
                    value={targetDays}
                    onChange={(e) => setTargetDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#A84A14] disabled:bg-[#F5F1EA]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Longevity ({customLongevity}/10) &amp; Sillage ({customSillage}/10)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={customLongevity}
                      onChange={(e) => setCustomLongevity(Number(e.target.value))}
                      className="flex-1 accent-[#A84A14]"
                    />
                    <input
                      type="range"
                      min={1}
                      max={10}
                      value={customSillage}
                      onChange={(e) => setCustomSillage(Number(e.target.value))}
                      className="flex-1 accent-[#1C1917]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#44403C]">
                    Cocok untuk Suasana
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Panas', 'Hujan', 'Hangout', 'Formal'] as WeatherMood[]).map((mood) => {
                      const active = customWeather.includes(mood);
                      return (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => toggleWeather(mood)}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1C1917] text-white'
                              : 'border border-[#E5DDD2] bg-white text-[#5E564E] hover:text-[#1C1917]'
                          }`}
                        >
                          {mood}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                  URL Foto Botol Asli (atau pilih visual studio)
                </label>
                <input
                  type="text"
                  value={customImage}
                  onChange={(e) => setCustomImage(e.target.value)}
                  placeholder="https://... (tempel URL foto botol asli)"
                  className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                />
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {BOTTLE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setCustomImage(preset.url)}
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                        customImage === preset.url
                          ? 'border-[#A84A14] bg-[#FBF2E6] font-medium text-[#A84A14]'
                          : 'border-[#E5DDD2] bg-white text-[#5E564E]'
                      }`}
                    >
                      <img src={preset.url} alt="" className="h-4 w-4 rounded-full object-cover" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#44403C]">
                  Negara Asal &amp; Deskripsi Singkat
                </label>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={customCountry}
                    onChange={(e) => setCustomCountry(e.target.value)}
                    placeholder="Negara asal"
                    className="rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                  />
                  <input
                    type="text"
                    value={customDesc}
                    onChange={(e) => setCustomDesc(e.target.value)}
                    placeholder="Deskripsi karakter aroma..."
                    className="sm:col-span-2 rounded-xl border border-[#E5DDD2] bg-white px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#44403C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToCatalog}
                  onChange={(e) => setSaveToCatalog(e.target.checked)}
                  className="rounded accent-[#A84A14]"
                />
                <span>Simpan juga ke Master Katalog bersama di Firestore</span>
              </label>

              <div className="flex justify-end gap-2.5 border-t border-[#ECE6DD] pt-4">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="rounded-full border border-[#DDD5C9] bg-white px-4 py-2 text-xs font-medium text-[#44403C] hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#1C1917] px-6 py-2 text-xs font-medium text-white transition-colors hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Menyimpan...' : 'Tambahkan Parfum'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
