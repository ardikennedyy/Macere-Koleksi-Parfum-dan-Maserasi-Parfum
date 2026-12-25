import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronDown, Plus, RotateCcw, Search, Share2, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { buildWhatsappBuyUrl, conditionLabel, formatRupiah } from '../lib/market';
import { Reveal } from '../components/Reveal';
import type { ListingStatus, MarketListing, PerfumeRegion } from '../types/perfume';

interface MarketPageProps {
  listings: MarketListing[];
  loading: boolean;
  error: string | null;
  onOpenSellModal: () => void;
  onUpdateStatus: (id: string, status: ListingStatus) => Promise<void>;
  onDeleteListing: (id: string) => Promise<void>;
}

type MarketFilter = 'Semua' | 'Baru' | 'Preloved' | 'Decant' | 'Jualan Saya';
type RegionFilter = 'Semua Kawasan' | PerfumeRegion;
type MarketSort = 'terbaru' | 'termurah' | 'termahal';

const MARKET_FILTERS: MarketFilter[] = ['Semua', 'Baru', 'Preloved', 'Decant', 'Jualan Saya'];
const REGION_FILTERS: RegionFilter[] = [
  'Semua Kawasan',
  'Timur Tengah',
  'Eropa',
  'Indonesia',
  'Lainnya',
];

export function MarketPage({
  listings,
  loading,
  error,
  onOpenSellModal,
  onUpdateStatus,
  onDeleteListing,
}: MarketPageProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeFilter, setActiveFilter] = useState<MarketFilter>('Semua');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('Semua Kawasan');
  const [sortBy, setSortBy] = useState<MarketSort>('terbaru');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionMenuOpen, setRegionMenuOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<MarketListing | null>(null);
  const regionMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedListing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedListing(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedListing]);

  async function handleShareListing(item: MarketListing) {
    const shareText = `${item.brand} ${item.name} (${conditionLabel(item.condition)}, ${item.volumeMl} ml) — ${formatRupiah(item.priceIdr)} di Maceré Bursa Parfum: ${window.location.origin}/bursa`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        showToast('Ringkasan & tautan iklan disalin.');
      }
    } catch {
      showToast('Gagal menyalin tautan.', 'info');
    }
  }

  useEffect(() => {
    if (!regionMenuOpen) return;
    function onOutside(e: MouseEvent) {
      if (regionMenuRef.current && !regionMenuRef.current.contains(e.target as Node)) {
        setRegionMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [regionMenuOpen]);

  const stats = useMemo(() => {
    let available = 0;
    let preloved = 0;
    let decant = 0;
    for (const l of listings) {
      if (l.status === 'tersedia') available += 1;
      if (l.condition === 'preloved') preloved += 1;
      if (l.condition === 'decant') decant += 1;
    }
    return { available, preloved, decant };
  }, [listings]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      if (activeFilter === 'Baru' && item.condition !== 'baru') return false;
      if (activeFilter === 'Preloved' && item.condition !== 'preloved') return false;
      if (activeFilter === 'Decant' && item.condition !== 'decant') return false;
      if (activeFilter === 'Jualan Saya' && item.sellerUid !== user?.uid) return false;

      if (regionFilter !== 'Semua Kawasan' && item.region !== regionFilter) return false;

      if (q) {
        const hay = `${item.brand} ${item.name} ${item.city} ${item.sellerName} ${item.region} ${item.aromaTags.join(' ')} ${item.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'termurah') return a.priceIdr - b.priceIdr;
      if (sortBy === 'termahal') return b.priceIdr - a.priceIdr;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [listings, activeFilter, regionFilter, sortBy, searchQuery, user?.uid]);

  return (
    <main className="animate-editorial mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Masthead */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
            BURSA KOMUNITAS
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1C1917] sm:text-[40px] sm:leading-[1.12]">
            Bursa Parfum
          </h1>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-[#5E564E]">
            Jual beli botol baru, preloved terawat, dan decant langsung antar kolektor dengan
            transparansi batch dan usia maserasi.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {/* Flat Architectural Counter */}
          <div className="grid w-full grid-cols-3 divide-x divide-[#EFEAE2] rounded-xl border border-[#E5DDD2] bg-white p-1.5 sm:inline-grid sm:w-auto">
            <div className="px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1B6B42]" />
                <span className="text-[9.5px] font-semibold tracking-[0.15em] text-[#5E564E] uppercase">
                  Tersedia
                </span>
              </div>
              <p className="mt-1.5 font-serif text-xl font-medium leading-none tabular-nums text-[#1C1917] sm:text-2xl">
                {stats.available}
              </p>
            </div>
            <div className="px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />
                <span className="text-[9.5px] font-semibold tracking-[0.15em] text-[#5E564E] uppercase">
                  Preloved
                </span>
              </div>
              <p className="mt-1.5 font-serif text-xl font-medium leading-none tabular-nums text-[#1C1917] sm:text-2xl">
                {stats.preloved}
              </p>
            </div>
            <div className="px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1C1917]" />
                <span className="text-[9.5px] font-semibold tracking-[0.15em] text-[#5E564E] uppercase">
                  Decant
                </span>
              </div>
              <p className="mt-1.5 font-serif text-xl font-medium leading-none tabular-nums text-[#1C1917] sm:text-2xl">
                {stats.decant}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenSellModal}
            className="tactile-press inline-flex shrink-0 items-center justify-center gap-2 rounded-[4px] bg-[#A84A14] px-5 py-3 text-[11.5px] font-medium tracking-[0.14em] text-[#FAF8F5] uppercase transition-colors hover:bg-[#1C1917] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Jual Parfum</span>
          </button>
        </div>
      </div>

      {/* Hairline Filter & Search Bar */}
      <div className="mt-8 flex flex-col justify-between gap-4 border-y border-[#E7E0D6] lg:flex-row lg:items-center">
        <div className="no-scrollbar flex items-center gap-6 overflow-x-auto">
          {MARKET_FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`relative shrink-0 py-3.5 text-[13px] tracking-[0.01em] transition-colors cursor-pointer ${
                  active
                    ? 'font-medium text-[#1C1917]'
                    : 'font-normal text-[#5E564E] hover:text-[#1C1917]'
                }`}
              >
                {filter}
                <span
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] transition-opacity ${
                    active ? 'bg-[#A84A14] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#EFEAE2] py-2.5 lg:justify-end lg:border-t-0 lg:py-0">
          <div className="relative flex flex-1 items-center lg:w-60 lg:flex-none">
            <Search className="pointer-events-none h-3.5 w-3.5 shrink-0 text-[#5E564E]" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari parfum, kota, penjual..."
              className="w-full bg-transparent py-1.5 pl-2.5 pr-6 text-[13px] text-[#1C1917] placeholder-[#8E857B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-0 text-[#5E564E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <span className="h-4 w-px bg-[#E7E0D6]" />

          <select
            aria-label="Urutkan listing"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as MarketSort)}
            className="bg-transparent py-1.5 text-[12.5px] text-[#5E564E] focus:outline-none cursor-pointer"
          >
            <option value="terbaru">Terbaru</option>
            <option value="termurah">Termurah</option>
            <option value="termahal">Termahal</option>
          </select>

          <span className="h-4 w-px bg-[#E7E0D6]" />

          <div ref={regionMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setRegionMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 py-1.5 text-[12.5px] transition-colors cursor-pointer ${
                regionFilter !== 'Semua Kawasan'
                  ? 'font-medium text-[#A84A14]'
                  : 'text-[#5E564E] hover:text-[#1C1917]'
              }`}
            >
              <span>{regionFilter}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${regionMenuOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {regionMenuOpen && (
              <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-[#E5DDD2] bg-white p-1 shadow-[0_12px_30px_-12px_rgba(28,25,23,0.18)]">
                {REGION_FILTERS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRegionFilter(r);
                      setRegionMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs cursor-pointer ${
                      regionFilter === r
                        ? 'bg-[#FAF8F5] font-medium text-[#A84A14]'
                        : 'text-[#44403C] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <span>{r}</span>
                    {regionFilter === r && <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 border-l-2 border-[#B42318] bg-red-50/70 px-4 py-3 text-xs text-[#B42318]">
          {error}
        </div>
      )}

      {/* Listings Grid */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 animate-pulse rounded-xl border border-[#E5DDD2] bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <section className="mt-8 flex flex-col justify-between gap-6 rounded-xl border border-[#E5DDD2] bg-white p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              ETALASE BURSA
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
              {listings.length === 0
                ? 'Belum ada parfum yang ditayangkan di bursa.'
                : 'Tidak ada parfum yang sesuai filter.'}
            </h2>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#5E564E]">
              {listings.length === 0
                ? 'Klik tombol Jual Parfum di kanan atas untuk menayangkan botol Anda, atau pilih langsung dari halaman detail parfum di koleksi Anda.'
                : 'Coba ubah kata kunci pencarian atau tampilkan kembali seluruh kategori parfum.'}
            </p>
          </div>

          {listings.length === 0 ? (
            <Link
              to="/"
              className="tactile-press inline-flex shrink-0 items-center gap-2 self-start rounded-[4px] border border-[#1C1917] px-5 py-2.5 text-[11.5px] font-medium tracking-[0.14em] text-[#1C1917] uppercase transition-colors hover:bg-[#1C1917] hover:text-[#FAF8F5] sm:self-center"
            >
              <span>Buka Koleksi Saya</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setActiveFilter('Semua');
                setRegionFilter('Semua Kawasan');
                setSearchQuery('');
              }}
              className="tactile-press inline-flex shrink-0 items-center gap-2 self-start rounded-[4px] border border-[#1C1917] px-5 py-2.5 text-[11.5px] font-medium tracking-[0.14em] text-[#1C1917] uppercase transition-colors hover:bg-[#1C1917] hover:text-[#FAF8F5] sm:self-center cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </section>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const isOwner = user?.uid === item.sellerUid;
            const isSold = item.status === 'terjual';

            return (
              <Reveal key={item.id} delayMs={(idx % 6) * 55}>
                <article
                  className={`flex h-full flex-col overflow-hidden rounded-xl border border-[#E5DDD2] bg-white transition-colors hover:border-[#1C1917]/35 ${
                    isSold ? 'opacity-70' : ''
                  }`}
                >
                  {/* Gallery Bottle Stage (clickable for full detail) */}
                  <button
                    type="button"
                    onClick={() => setSelectedListing(item)}
                    className="group relative flex h-56 w-full items-center justify-center bg-white p-6 text-left cursor-pointer"
                  >
                    <div className="flex h-44 w-36 items-center justify-center overflow-hidden rounded-md">
                      <img
                        src={item.imageUrl}
                        alt={`${item.brand} ${item.name}`}
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/images/bottles/amber-warm.jpg';
                        }}
                      />
                    </div>

                    <span className="absolute left-4 top-3.5 text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                      {conditionLabel(item.condition)}
                    </span>

                    <span
                      className={`absolute right-4 top-3.5 inline-flex items-center gap-1.5 text-[10.5px] font-medium ${
                        isSold ? 'text-[#7A7168]' : 'text-[#1B6B42]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSold ? 'bg-[#8E857B]' : 'bg-[#1B6B42]'
                        }`}
                      />
                      {isSold ? 'Terjual' : 'Tersedia'}
                    </span>
                  </button>

                  {/* Content Body */}
                  <div className="flex flex-1 flex-col justify-between border-t border-[#F0EAE0] bg-[#FCFBF9] p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                        <span className="truncate">{item.brand}</span>
                        <span className="shrink-0 text-[#A84A14]">{item.region}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedListing(item)}
                        className="mt-1 block max-w-full truncate text-left font-serif text-2xl font-medium text-[#1C1917] transition-colors hover:text-[#A84A14] cursor-pointer"
                      >
                        {item.name}
                      </button>

                      <p className="mt-1 text-xs text-[#5E564E]">
                        {item.volumeMl} ml
                        {item.condition === 'preloved' ? ` · Sisa ${item.fillLevelPercent}%` : ''}
                        {item.macerationDays ? ` · Maserasi ${item.macerationDays} hari` : ''}
                      </p>

                      {item.note && (
                        <p className="mt-3 line-clamp-2 border-l-2 border-[#E5DDD2] pl-2.5 text-xs leading-relaxed text-[#5E564E]">
                          {item.note}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-serif text-2xl font-semibold tabular-nums text-[#1C1917]">
                          {formatRupiah(item.priceIdr)}
                        </p>
                        <p className="truncate text-[11px] text-[#5E564E]">
                          {item.sellerName} · {item.city}
                        </p>
                      </div>

                      {isOwner ? (
                        <div className="mt-4 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void onUpdateStatus(item.id, isSold ? 'tersedia' : 'terjual')
                            }
                            className="tactile-press flex-1 rounded-[4px] border border-[#1C1917] py-2 text-[11px] font-medium tracking-[0.12em] text-[#1C1917] uppercase transition-colors hover:bg-[#1C1917] hover:text-white cursor-pointer"
                          >
                            {isSold ? 'Tandai Tersedia' : 'Tandai Terjual'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Hapus iklan "${item.brand} ${item.name}"?`)) {
                                void onDeleteListing(item.id);
                              }
                            }}
                            aria-label="Hapus iklan"
                            className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#DFD7CC] text-[#7A7168] hover:border-red-300 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <div className="mt-4 flex items-center gap-2">
                          <a
                            href={isSold ? undefined : buildWhatsappBuyUrl(item)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-disabled={isSold}
                            className={`tactile-press flex flex-1 items-center justify-center gap-1.5 rounded-[4px] py-2.5 text-[11.5px] font-medium tracking-[0.14em] uppercase transition-colors ${
                              isSold
                                ? 'pointer-events-none bg-[#E7E0D6] text-[#7A7168]'
                                : 'bg-[#1C1917] text-[#FAF8F5] hover:bg-[#A84A14]'
                            }`}
                          >
                            <span>{isSold ? 'Sudah Terjual' : 'Beli via WhatsApp'}</span>
                            {!isSold && <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
                          </a>
                          <button
                            type="button"
                            onClick={() => void handleShareListing(item)}
                            aria-label={`Bagikan iklan ${item.name}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#DFD7CC] bg-white text-[#5E564E] transition-colors hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
                          >
                            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}

      {/* Listing Detail Modal (portaled to body so it always sits above Navbar & mobile bottom bar) */}
      {selectedListing &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="listing-detail-title"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedListing(null);
            }}
          >
            <div className="animate-editorial relative grid max-h-[88vh] w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-2xl border border-[#E5DDD2] bg-[#FAF8F5] shadow-[0_28px_70px_-20px_rgba(28,25,23,0.45)] sm:grid-cols-12">
              <button
                type="button"
                onClick={() => setSelectedListing(null)}
                aria-label="Tutup detail"
                className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DDD2] bg-white/95 text-[#44403C] transition-colors hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="relative flex h-52 min-w-0 items-center justify-center border-b border-[#EFEAE2] bg-white p-5 sm:col-span-5 sm:h-auto sm:min-h-[320px] sm:border-b-0 sm:border-r">
                <div className="flex h-40 w-32 items-center justify-center overflow-hidden rounded-md sm:h-56 sm:w-44">
                  <img
                    src={selectedListing.imageUrl}
                    alt={`${selectedListing.brand} ${selectedListing.name}`}
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="absolute left-4 top-4 text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                  {conditionLabel(selectedListing.condition)}
                </span>
              </div>

              <div className="flex min-w-0 flex-col justify-between p-5 sm:col-span-7 sm:p-6">
                <div>
                  <div className="pr-8">
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
                      {selectedListing.brand} · {selectedListing.region}
                    </p>
                    <h2
                      id="listing-detail-title"
                      className="mt-1 font-serif text-2xl font-medium leading-tight text-[#1C1917] sm:text-3xl"
                    >
                      {selectedListing.name}
                    </h2>
                  </div>

                  <p className="mt-2.5 font-serif text-2xl font-semibold tabular-nums text-[#1C1917] sm:text-3xl">
                    {formatRupiah(selectedListing.priceIdr)}
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-[#E7E0D6] py-3.5 text-xs">
                    <div>
                      <dt className="text-[10px] tracking-[0.14em] text-[#7A7168] uppercase">Volume</dt>
                      <dd className="mt-0.5 font-medium text-[#1C1917]">{selectedListing.volumeMl} ml</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] tracking-[0.14em] text-[#7A7168] uppercase">Sisa Cairan</dt>
                      <dd className="mt-0.5 font-medium text-[#1C1917]">{selectedListing.fillLevelPercent}%</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] tracking-[0.14em] text-[#7A7168] uppercase">Penjual &amp; Kota</dt>
                      <dd className="mt-0.5 font-medium text-[#1C1917]">
                        {selectedListing.sellerName} · {selectedListing.city}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] tracking-[0.14em] text-[#7A7168] uppercase">Maserasi / Batch</dt>
                      <dd className="mt-0.5 font-medium text-[#1C1917]">
                        {selectedListing.macerationDays ? `${selectedListing.macerationDays} hari` : '—'}
                        {selectedListing.batchCode ? ` · ${selectedListing.batchCode}` : ''}
                      </dd>
                    </div>
                  </dl>

                  {selectedListing.note && (
                    <p className="mt-3.5 text-xs leading-relaxed text-[#5E564E]">
                      {selectedListing.note}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex w-full items-center gap-2">
                  {user?.uid !== selectedListing.sellerUid && (
                    <a
                      href={
                        selectedListing.status === 'terjual'
                          ? undefined
                          : buildWhatsappBuyUrl(selectedListing)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`tactile-press flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] px-3 py-2.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors sm:px-4 sm:tracking-[0.12em] ${
                        selectedListing.status === 'terjual'
                          ? 'pointer-events-none bg-[#E7E0D6] text-[#7A7168]'
                          : 'bg-[#1C1917] text-[#FAF8F5] hover:bg-[#A84A14]'
                      }`}
                    >
                      <span>
                        {selectedListing.status === 'terjual' ? 'Sudah Terjual' : 'Beli via WhatsApp'}
                      </span>
                      {selectedListing.status !== 'terjual' && (
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleShareListing(selectedListing)}
                    aria-label="Bagikan iklan"
                    className="tactile-press inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] border border-[#D6CEC2] bg-white px-3 text-[11px] font-medium tracking-[0.12em] text-[#1C1917] uppercase hover:border-[#1C1917] sm:px-4 cursor-pointer"
                  >
                    <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Bagikan</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </main>
  );
}
