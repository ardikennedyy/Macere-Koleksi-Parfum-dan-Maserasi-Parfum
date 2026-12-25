import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, ChevronDown, Search, Star, Trash2, X } from 'lucide-react';
import { computeMacerationProgress } from '../lib/maceration';
import { formatRupiah } from '../lib/market';
import { REAL_PERFUME_IMAGES } from '../data/realPerfumeImages';
import { Reveal } from '../components/Reveal';
import { CatalogMarquee } from '../components/CatalogMarquee';
import { ScentCalendar } from '../components/ScentCalendar';
import type { CatalogPerfume, PerfumeRegion, UserPerfume, WishlistItem } from '../types/perfume';

interface CollectionPageProps {
  items: UserPerfume[];
  catalog: CatalogPerfume[];
  wishlist: WishlistItem[];
  loading: boolean;
  error: string | null;
  onOpenAddModal: () => void;
  onSelectCatalogPerfume: (perfume: CatalogPerfume) => void;
  onToggleWishlist: (perfume: CatalogPerfume) => Promise<void>;
  onRemoveWishlist: (id: string) => Promise<void>;
  onSeedSample: () => Promise<void>;
}

type PrimaryFilter =
  | 'Semua'
  | 'Siap Pakai'
  | 'Maserasi'
  | 'Fresh'
  | 'Sweet'
  | 'Woody'
  | 'Wishlist';
type RegionFilter = 'Semua Kawasan' | PerfumeRegion;

const PRIMARY_FILTERS: PrimaryFilter[] = [
  'Semua',
  'Siap Pakai',
  'Maserasi',
  'Fresh',
  'Sweet',
  'Woody',
  'Wishlist',
];

const REGION_FILTERS: RegionFilter[] = [
  'Semua Kawasan',
  'Timur Tengah',
  'Eropa',
  'Indonesia',
  'Lainnya',
];

export function CollectionPage({
  items,
  catalog,
  wishlist,
  loading,
  error,
  onOpenAddModal,
  onSelectCatalogPerfume,
  onToggleWishlist,
  onRemoveWishlist,
  onSeedSample,
}: CollectionPageProps) {
  const wishlistIds = useMemo(() => new Set(wishlist.map((w) => w.catalogId)), [wishlist]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<PrimaryFilter>('Semua');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('Semua Kawasan');
  const [regionMenuOpen, setRegionMenuOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const regionMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!regionMenuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (regionMenuRef.current && !regionMenuRef.current.contains(event.target as Node)) {
        setRegionMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [regionMenuOpen]);

  const stats = useMemo(() => {
    let ready = 0;
    let macerating = 0;
    for (const item of items) {
      const prog = computeMacerationProgress(
        item.macerationStartDate,
        item.macerationTargetDays,
        item.status,
      );
      if (prog.isReady) ready += 1;
      else macerating += 1;
    }
    return { total: items.length, ready, macerating };
  }, [items]);

  const insights = useMemo(() => {
    if (items.length < 1) return null;
    const familyCounts: Record<string, number> = {};
    let totalRemainingMl = 0;
    let totalValueIdr = 0;
    let signature: UserPerfume | null = null;
    let topRated: UserPerfume | null = null;

    for (const item of items) {
      familyCounts[item.aromaFamily] = (familyCounts[item.aromaFamily] || 0) + 1;
      const pct = typeof item.fillLevelPercent === 'number' ? item.fillLevelPercent : 100;
      totalRemainingMl += Math.round((item.volumeMl * pct) / 100);
      if (typeof item.purchasePriceIdr === 'number' && item.purchasePriceIdr > 0) {
        totalValueIdr += item.purchasePriceIdr;
      }
      if ((item.wearCount ?? 0) > (signature?.wearCount ?? 0)) {
        signature = item;
      }
      if ((item.personalRating ?? 0) > (topRated?.personalRating ?? 0)) {
        topRated = item;
      }
    }

    const families = Object.entries(familyCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, count]) => ({
        name,
        count,
        pct: Math.round((count / items.length) * 100),
      }));

    return {
      families,
      totalRemainingMl,
      totalValueIdr,
      signature,
      topRated,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      const progress = computeMacerationProgress(
        item.macerationStartDate,
        item.macerationTargetDays,
        item.status,
      );

      if (activeFilter === 'Siap Pakai' && !progress.isReady) return false;
      if (activeFilter === 'Maserasi' && progress.isReady) return false;
      if (
        (activeFilter === 'Fresh' || activeFilter === 'Sweet' || activeFilter === 'Woody') &&
        item.aromaFamily !== activeFilter &&
        !item.aromaTags.some((t) => t.toLowerCase() === activeFilter.toLowerCase())
      ) {
        return false;
      }

      if (regionFilter !== 'Semua Kawasan' && item.region !== regionFilter) {
        return false;
      }

      if (q) {
        const haystack = [
          item.brand,
          item.name,
          item.region,
          item.country,
          item.aromaFamily,
          ...item.aromaTags,
          ...item.topNotes,
          ...item.middleNotes,
          ...item.baseNotes,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    // Sort dynamically based on the selected tab
    return [...list].sort((a, b) => {
      const progA = computeMacerationProgress(a.macerationStartDate, a.macerationTargetDays, a.status);
      const progB = computeMacerationProgress(b.macerationStartDate, b.macerationTargetDays, b.status);

      if (activeFilter === 'Maserasi') {
        return progA.remainingDays - progB.remainingDays;
      }
      if (activeFilter === 'Siap Pakai') {
        return progB.elapsedDays - progA.elapsedDays;
      }
      if (activeFilter === 'Fresh' || activeFilter === 'Sweet' || activeFilter === 'Woody') {
        const aExact = a.aromaFamily === activeFilter ? 1 : 0;
        const bExact = b.aromaFamily === activeFilter ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return b.longevityScore - a.longevityScore;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [items, searchQuery, activeFilter, regionFilter]);

  const activeAromaFilter =
    activeFilter === 'Fresh' || activeFilter === 'Sweet' || activeFilter === 'Woody'
      ? activeFilter
      : null;

  const activeRegionForMarquee: 'Semua' | PerfumeRegion =
    regionFilter === 'Semua Kawasan' ? 'Semua' : regionFilter;

  async function handleSeed() {
    setSeeding(true);
    try {
      await onSeedSample();
    } finally {
      setSeeding(false);
    }
  }

  const emptySpread = (
    <Reveal>
    <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white">
        <div className="grid lg:grid-cols-12">
          {/* Left: Editorial Copy & Actions */}
          <div className="flex flex-col justify-between p-8 sm:p-11 lg:col-span-7">
            <div>
              <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
                ARSIP BELUM TERISI
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium leading-[1.18] tracking-[-0.015em] text-[#1E1B18] sm:text-[34px]">
                Mulai catat botol pertama di ruang koleksi Anda.
              </h2>
              <p className="mt-3.5 max-w-lg text-[13.5px] leading-relaxed text-[#6E665E]">
                Pilih langsung dari {catalog.length} parfum nyata lintas kawasan—Eropa, Timur Tengah, hingga
                brand lokal Indonesia—atau tambahkan botol kustom dengan catatan maserasinya.
              </p>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="tactile-press inline-flex items-center gap-2 rounded-full bg-[#1E1B18] px-5 py-2.5 text-[13px] font-medium tracking-[0.01em] text-white transition-colors hover:bg-[#A84A14] cursor-pointer"
                >
                  <span>Jelajahi Master Katalog</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleSeed()}
                  disabled={seeding}
                  className="tactile-press inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C9] bg-transparent px-5 py-2.5 text-[13px] font-medium text-[#4A433D] transition-colors hover:border-[#1E1B18] hover:text-[#1E1B18] disabled:opacity-60 cursor-pointer"
                >
                  <span>{seeding ? 'Memuat contoh...' : 'Muat 6 Parfum Contoh'}</span>
                </button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F0EAE0] pt-5 text-[11px] tracking-[0.12em] text-[#8E857B] uppercase">
                <span>Eropa • Niche &amp; Designer</span>
                <span>Timur Tengah • Oud &amp; Gourmand</span>
                <span>Indonesia • Lokal</span>
              </div>
            </div>
          </div>

          {/* Right: Curated 3-Region Real Bottle Showcase */}
          <div className="flex flex-col justify-between border-t border-[#ECE6DD] bg-[#F7F3EC] p-7 sm:p-9 lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#7A7168] uppercase">
                TERSEDIA DI KATALOG
              </span>
              <span className="font-serif text-xs italic text-[#7A7168]">{catalog.length} entri</span>
            </div>

            <div className="my-6 grid grid-cols-3 gap-3">
              {[
                {
                  id: 'le-labo-santal-33',
                  brand: 'Le Labo',
                  name: 'Santal 33',
                  region: 'Eropa',
                },
                {
                  id: 'lattafa-khamrah',
                  brand: 'Lattafa',
                  name: 'Khamrah',
                  region: 'Timur Tengah',
                },
                {
                  id: 'hmns-orgasm',
                  brand: 'HMNS',
                  name: 'Orgasm',
                  region: 'Indonesia',
                },
              ].map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    const match = catalog.find((c) => c.id === sample.id);
                    if (match) onSelectCatalogPerfume(match);
                    else onOpenAddModal();
                  }}
                  className="group flex flex-col rounded-xl border border-[#E7E0D6] bg-white p-2.5 text-left transition-all hover:-translate-y-0.5 hover:border-[#C9BFB2] cursor-pointer"
                >
                  <div className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-lg bg-white p-2">
                    <div className="flex h-24 w-20 items-center justify-center overflow-hidden rounded-sm">
                      <img
                        src={REAL_PERFUME_IMAGES[sample.id]}
                        alt={`${sample.brand} ${sample.name}`}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  </div>
                  <p className="mt-2 truncate text-[9.5px] font-semibold tracking-[0.12em] text-[#8E857B] uppercase">
                    {sample.brand}
                  </p>
                  <p className="truncate font-serif text-xs font-medium text-[#1E1B18]">
                    {sample.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] text-[#A84A14]">{sample.region}</p>
                </button>
              ))}
            </div>

            <p className="text-[11.5px] leading-relaxed text-[#7A7168]">
              Setiap parfum dilengkapi piramida aroma, estimasi performa, dan foto botol asli.
            </p>
          </div>
        </div>
      </div>
    </section>
    </Reveal>
  );

  return (
    <>
      <main className="animate-editorial mx-auto max-w-6xl px-4 pt-10 pb-2 sm:px-6 lg:px-8">
      {/* Editorial Masthead */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
            RUANG PENYIMPANAN PRIBADI
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1E1B18] sm:text-[40px] sm:leading-[1.12]">
            Selamat Datang Kembali, Koleksi Anda
          </h1>
        </div>

        {/* Refined Flat Architectural Counter */}
        <div className="grid w-full grid-cols-3 divide-x divide-[#EFEAE2] rounded-xl border border-[#E5DDD2] bg-white p-1.5 sm:inline-grid sm:w-auto lg:self-end">
          <button
            type="button"
            onClick={() => setActiveFilter('Semua')}
            className={`rounded-xl px-3 py-2 text-left transition-colors sm:px-4 cursor-pointer ${
              activeFilter === 'Semua' ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/70'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1E1B18]" />
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#7A7168] uppercase">
                Koleksi
              </span>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1 font-serif text-2xl font-medium leading-none tabular-nums text-[#1E1B18]">
              <span>{stats.total}</span>
              <span className="font-sans text-[11px] font-normal text-[#9A9086]">botol</span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('Siap Pakai')}
            className={`rounded-xl px-3 py-2 text-left transition-colors sm:px-4 cursor-pointer ${
              activeFilter === 'Siap Pakai' ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/70'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F7A4C]" />
              <span className="truncate text-[9.5px] font-semibold tracking-[0.14em] text-[#7A7168] uppercase sm:text-[10px] sm:tracking-[0.16em]">
                Siap Pakai
              </span>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1 font-serif text-xl font-medium leading-none tabular-nums text-[#1E1B18] sm:text-2xl">
              <span>{stats.ready}</span>
              <span className="font-sans text-[10.5px] font-normal text-[#9A9086] sm:text-[11px]">
                botol
              </span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveFilter('Maserasi')}
            className={`rounded-xl px-3 py-2 text-left transition-colors sm:px-4 cursor-pointer ${
              activeFilter === 'Maserasi' ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/70'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A84A14]" />
              <span className="truncate text-[9.5px] font-semibold tracking-[0.14em] text-[#7A7168] uppercase sm:text-[10px] sm:tracking-[0.16em]">
                Maserasi
              </span>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1 font-serif text-xl font-medium leading-none tabular-nums text-[#1E1B18] sm:text-2xl">
              <span>{stats.macerating}</span>
              <span className="font-sans text-[10.5px] font-normal text-[#9A9086] sm:text-[11px]">
                botol
              </span>
            </p>
          </button>
        </div>
      </div>

      {/* Architectural Hairline Filter & Search Bar */}
      <div className="mt-8 flex flex-col justify-between gap-4 border-y border-[#E7E0D6] py-0 lg:flex-row lg:items-center">
        {/* Left: Typographic Filter Tabs */}
        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto sm:gap-6">
          {PRIMARY_FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`relative shrink-0 py-3.5 text-[13px] tracking-[0.01em] transition-colors cursor-pointer ${
                  active
                    ? 'font-medium text-[#1E1B18]'
                    : 'font-normal text-[#7A7168] hover:text-[#1E1B18]'
                }`}
              >
                {filter}
                {filter === 'Wishlist' && wishlist.length > 0 && (
                  <span className="ml-1 text-[11px] tabular-nums text-[#A84A14]">
                    ({wishlist.length})
                  </span>
                )}
                <span
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] transition-opacity ${
                    active ? 'bg-[#A84A14] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Minimal Inline Search + Custom Editorial Region Selector */}
        <div className="flex items-center justify-between gap-4 border-t border-[#EFEAE2] py-2.5 lg:justify-end lg:border-t-0 lg:py-0">
          <div className="relative flex flex-1 items-center lg:w-60 lg:flex-none">
            <Search className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#9A9086]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari parfum, brand, notes..."
              className="w-full bg-transparent py-1.5 pl-2.5 pr-6 text-[13px] text-[#1E1B18] placeholder-[#9A9086] outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-0 text-[#9A9086] hover:text-[#1E1B18] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="h-4 w-px bg-[#E7E0D6]" />

          {/* Custom Editorial Region Dropdown */}
          <div ref={regionMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setRegionMenuOpen((prev) => !prev)}
              aria-expanded={regionMenuOpen}
              className={`inline-flex items-center gap-1.5 py-1.5 text-[12.5px] tracking-[0.01em] transition-colors cursor-pointer ${
                regionFilter !== 'Semua Kawasan'
                  ? 'font-medium text-[#A84A14]'
                  : 'text-[#6E665E] hover:text-[#1E1B18]'
              }`}
            >
              <span>{regionFilter}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  regionMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {regionMenuOpen && (
              <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-[#E7E0D6] bg-white p-1 shadow-[0_12px_30px_-12px_rgba(30,27,24,0.16)]">
                {REGION_FILTERS.map((r) => {
                  const selected = regionFilter === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRegionFilter(r);
                        setRegionMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#FAF8F5] font-medium text-[#A84A14]'
                          : 'text-[#4A433D] hover:bg-[#FAF8F5] hover:text-[#1E1B18]'
                      }`}
                    >
                      <span>{r}</span>
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Quiet Architectural Wardrobe Insights Strip */}
      {insights && activeFilter !== 'Wishlist' && (
        <Reveal>
        <section
          aria-label="Wawasan Lemari Parfum"
          className="mt-6 grid gap-5 rounded-xl border border-[#E7E0D6] bg-white px-5 py-4 sm:grid-cols-12 sm:items-center"
        >
          <div className="sm:col-span-6">
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
              <span>Komposisi Aroma</span>
              <span className="font-normal tracking-[0.06em] text-[#8E857B]">
                {insights.families.map((f) => `${f.name} ${f.pct}%`).join(' · ')}
              </span>
            </div>
            <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
              {insights.families.map((f, idx) => (
                <div
                  key={f.name}
                  style={{ width: `${f.pct}%` }}
                  className={
                    idx === 0
                      ? 'bg-[#1C1917]'
                      : idx === 1
                        ? 'bg-[#A84A14]'
                        : 'bg-[#C5B9AA]'
                  }
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F0EAE0] pt-3 sm:col-span-6 sm:justify-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#7A7168] uppercase">
                Sisa Cairan
              </p>
              <p className="mt-0.5 font-serif text-lg font-medium tabular-nums text-[#1C1917]">
                {insights.totalRemainingMl.toLocaleString('id-ID')}{' '}
                <span className="font-sans text-[11px] font-normal text-[#7A7168]">ml</span>
              </p>
            </div>
            {insights.totalValueIdr > 0 && (
              <div className="border-l border-[#F0EAE0] pl-4">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-[#7A7168] uppercase">
                  Nilai Koleksi
                </p>
                <p className="mt-0.5 font-serif text-lg font-medium tabular-nums text-[#1C1917]">
                  {formatRupiah(insights.totalValueIdr)}
                </p>
              </div>
            )}
            {(insights.topRated || insights.signature) && (
              <div className="border-l border-[#F0EAE0] pl-4 text-right">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-[#A84A14] uppercase">
                  {insights.topRated ? `Favorit ★ ${insights.topRated.personalRating}` : 'Sering Dipakai'}
                </p>
                <p className="mt-0.5 max-w-[150px] truncate font-serif text-base font-medium text-[#1C1917]">
                  {(insights.topRated ?? insights.signature)?.name}
                </p>
              </div>
            )}
          </div>
        </section>
        </Reveal>
      )}

      {/* Wishlist View when Wishlist tab is active */}
      {activeFilter === 'Wishlist' ? (
        wishlist.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E7E0D6] bg-white p-8 sm:p-10">
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              DAFTAR INCARAN
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
              Wishlist Anda masih kosong.
            </h2>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#5E564E]">
              Klik ikon bookmark di pojok kiri atas kartu parfum pada galeri katalog di bawah untuk
              menyimpan parfum incaran Anda.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wishlist.map((w, idx) => {
              const catalogMatch = catalog.find((c) => c.id === w.catalogId);
              return (
                <Reveal key={w.id} delayMs={(idx % 6) * 55}>
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-[#E7E0D6] bg-white p-4">
                    <div className="flex items-start gap-4">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EFEAE2] bg-white p-2">
                        <img
                          src={w.imageUrl}
                          alt={w.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                            {w.brand}
                          </p>
                          <button
                            type="button"
                            onClick={() => void onRemoveWishlist(w.id)}
                            aria-label={`Hapus ${w.name} dari wishlist`}
                            className="text-[#8E857B] hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <h3 className="mt-0.5 truncate font-serif text-xl font-medium text-[#1C1917]">
                          {w.name}
                        </h3>
                        <p className="mt-0.5 text-[11.5px] text-[#5E564E]">
                          {w.concentration} • {w.region}
                        </p>
                        <p className="mt-1.5 text-[11px] text-[#A84A14]">
                          {w.aromaTags.join(' • ')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#F2ECE3] pt-3">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#5E564E]">
                        <Bookmark className="h-3 w-3 fill-[#A84A14] text-[#A84A14]" aria-hidden="true" />
                        Incaran
                      </span>
                      {catalogMatch && (
                        <button
                          type="button"
                          onClick={() => onSelectCatalogPerfume(catalogMatch)}
                          className="tactile-press inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3.5 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#A84A14] cursor-pointer"
                        >
                          <span>Pindahkan ke Koleksi</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )
      ) : loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="flex h-44 animate-pulse gap-5 rounded-2xl border border-[#EAE5DD] bg-white p-5"
            >
              <div className="h-32 w-32 shrink-0 rounded-xl bg-[#F0EAE1]" />
              <div className="flex flex-1 flex-col justify-between py-1">
                <div className="space-y-2.5">
                  <div className="h-3 w-24 rounded bg-[#F0EAE1]" />
                  <div className="h-5 w-48 rounded bg-[#EAE3D8]" />
                  <div className="h-3 w-32 rounded bg-[#F0EAE1]" />
                </div>
                <div className="h-6 w-full rounded bg-[#F5F1EB]" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? null : filteredItems.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#EAE5DD] bg-white px-6 py-12 text-center">
          <p className="font-serif text-xl text-[#1E1B18]">Tidak ada parfum yang cocok</p>
          <p className="mt-1 text-sm text-[#6E665E]">
            Coba ubah kata kunci pencarian atau reset filter aroma/kawasan.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('Semua');
              setRegionFilter('Semua Kawasan');
            }}
            className="mt-4 rounded-lg border border-[#EAE5DD] px-4 py-2 text-xs font-medium text-[#1E1B18] hover:bg-[#FAF8F5] cursor-pointer"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        /* 2-Column Perfume Card Grid */
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filteredItems.map((item, idx) => {
            const progress = computeMacerationProgress(
              item.macerationStartDate,
              item.macerationTargetDays,
              item.status,
            );
            return (
              <Reveal key={item.id} delayMs={(idx % 6) * 55}>
                <Link
                  to={`/parfum/${item.id}`}
                  className="tactile-press group flex h-full flex-col gap-4 rounded-xl border border-[#E5DDD2] bg-white p-5 transition-colors hover:border-[#1C1917]/35 sm:flex-row sm:gap-5"
                >
                <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#F0EAE0] bg-white p-3 sm:h-36 sm:w-36">
                  <div className="flex h-36 w-28 items-center justify-center overflow-hidden rounded-sm sm:h-28 sm:w-24">
                    <img
                      src={item.imageUrl}
                      alt={`${item.brand} ${item.name}`}
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/images/bottles/amber-warm.jpg';
                      }}
                    />
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                        {item.brand}
                      </p>
                      {progress.isReady ? (
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-[#1B6B42]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#1B6B42]" />
                          Siap Pakai
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium tabular-nums text-[#A84A14]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />
                          Hari {progress.elapsedDays}/{progress.targetDays}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1.5 truncate font-serif text-2xl font-medium text-[#1C1917] transition-colors group-hover:text-[#A84A14]">
                      {item.name}
                    </h2>

                    <p className="mt-1 text-xs text-[#5E564E]">
                      {item.volumeMl} ml
                      {typeof item.fillLevelPercent === 'number' && item.fillLevelPercent < 100
                        ? ` (sisa ${item.fillLevelPercent}%)`
                        : ''}{' '}
                      · Batch {item.batchCode || '-'} · {item.region}
                      {item.wearCount ? ` · Dipakai ${item.wearCount}×` : ''}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0EAE0] pt-3">
                    <span className="inline-flex items-center gap-1.5 truncate text-[11px] font-medium tracking-[0.06em] text-[#44403C]">
                      <span className="truncate">
                        {item.aromaTags.slice(0, 2).join(' · ') || item.aromaFamily}
                      </span>
                      {typeof item.personalRating === 'number' && item.personalRating > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[#A84A14]">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>{item.personalRating}</span>
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-[#5E564E]">
                      {progress.isReady
                        ? 'Matang sempurna'
                        : `${progress.remainingDays} hari tersisa`}
                    </span>
                  </div>
                </div>
              </Link>
              </Reveal>
            );
          })}
        </div>
      )}

      {!loading && items.length > 0 && activeFilter !== 'Wishlist' && (
        <Reveal delayMs={80}>
          <ScentCalendar items={items} />
        </Reveal>
      )}
      </main>

      <CatalogMarquee
        catalog={catalog}
        activeAroma={activeAromaFilter}
        activeRegion={activeRegionForMarquee}
        searchQuery={searchQuery}
        compact={!loading && items.length === 0 && activeFilter !== 'Wishlist'}
        wishlistIds={wishlistIds}
        onToggleWishlist={(p) => void onToggleWishlist(p)}
        onSelectPerfume={onSelectCatalogPerfume}
        onOpenFullCatalog={onOpenAddModal}
      />

      {!loading && items.length === 0 && activeFilter !== 'Wishlist' && emptySpread}
    </>
  );
}
