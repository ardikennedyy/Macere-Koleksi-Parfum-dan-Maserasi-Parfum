import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Pause, Play } from 'lucide-react';
import { Reveal } from './Reveal';
import type { CatalogPerfume, PerfumeRegion } from '../types/perfume';

interface CatalogMarqueeProps {
  catalog: CatalogPerfume[];
  activeAroma?: 'Fresh' | 'Sweet' | 'Woody' | null;
  activeRegion?: 'Semua' | PerfumeRegion;
  searchQuery?: string;
  compact?: boolean;
  wishlistIds?: Set<string>;
  onToggleWishlist?: (perfume: CatalogPerfume) => void;
  onSelectPerfume: (perfume: CatalogPerfume) => void;
  onOpenFullCatalog: () => void;
}

export function CatalogMarquee({
  catalog,
  activeAroma = null,
  activeRegion = 'Semua',
  searchQuery = '',
  compact = false,
  wishlistIds,
  onToggleWishlist,
  onSelectPerfume,
  onOpenFullCatalog,
}: CatalogMarqueeProps) {
  const [paused, setPaused] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = catalog.filter((item) => {
      if (activeRegion !== 'Semua' && item.region !== activeRegion) return false;
      if (
        activeAroma &&
        item.aromaFamily !== activeAroma &&
        !item.aromaTags.some((t) => t.toLowerCase() === activeAroma.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const text = `${item.brand} ${item.name} ${item.region} ${item.aromaFamily} ${item.aromaTags.join(' ')} ${item.topNotes.join(' ')} ${item.baseNotes.join(' ')}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    if (activeAroma) {
      return [...list].sort((a, b) => {
        const aExact = a.aromaFamily === activeAroma ? 1 : 0;
        const bExact = b.aromaFamily === activeAroma ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
        return b.longevityScore - a.longevityScore;
      });
    }
    return list;
  }, [catalog, activeRegion, activeAroma, searchQuery]);

  // Calibrate duration proportionally so scroll speed stays calm & steady regardless of count
  const durationSec = Math.max(36, Math.round(filtered.length * 1.8));

  if (catalog.length === 0) return null;

  return (
    <Reveal>
    <section
      aria-label="Galeri Master Katalog Parfum"
      className={compact ? 'mt-8' : 'mt-16 border-t border-[#E7E0D6] pt-10'}
    >
      {/* Aligned Editorial Header */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
              ARSIP MASTER KATALOG
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1C1917]">
              {activeAroma
                ? `Kurasi Aroma ${activeAroma} (${filtered.length} Parfum)`
                : `Eksplorasi ${filtered.length} Parfum`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            {/* Accessible Pause / Play Control */}
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? 'Putar geser otomatis' : 'Jeda geser otomatis'}
              className="tactile-press inline-flex items-center gap-1.5 rounded-full border border-[#DFD7CC] bg-white px-3 py-1 text-[11.5px] font-medium text-[#44403C] transition-colors hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
            >
              {paused ? (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Putar</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Jeda</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenFullCatalog}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A84A14] transition-colors hover:text-[#8C3B0E] cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Bleed Soft-Faded Editorial Runway */}
      <div className="relative mt-7 overflow-hidden">
        {/* Soft Left & Right Alabaster Edge Vignettes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#FAF8F5] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-[#FAF8F5] to-transparent sm:w-20"
        />

        <div
          key={`${activeRegion}-${activeAroma ?? 'all'}-${searchQuery}-${filtered.length}`}
          style={{
            animationDuration: `${durationSec}s`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
          className="marquee-track flex w-max gap-4 py-2 hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
        >
          {/* Render two identical sets for seamless infinite glide */}
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex shrink-0 items-stretch gap-4"
            >
              {filtered.map((item) => {
                const isWishlisted = wishlistIds?.has(item.id) ?? false;
                return (
                  <div
                    key={`${dupIndex}-${item.id}`}
                    className="tactile-press group relative flex w-44 shrink-0 flex-col overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#C5B9AA] hover:shadow-[0_14px_30px_-18px_rgba(28,25,23,0.28)] sm:w-48"
                  >
                    {onToggleWishlist && (
                      <button
                        type="button"
                        tabIndex={dupIndex === 1 ? -1 : 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(item);
                        }}
                        aria-label={
                          isWishlisted
                            ? `Hapus ${item.name} dari Wishlist`
                            : `Simpan ${item.name} ke Wishlist`
                        }
                        aria-pressed={isWishlisted}
                        className={`absolute left-2.5 top-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                          isWishlisted
                            ? 'border-[#A84A14] bg-[#FBF2E6] text-[#A84A14]'
                            : 'border-[#EFEAE2] bg-white/90 text-[#7A7168] hover:border-[#A84A14] hover:text-[#A84A14]'
                        }`}
                      >
                        <Bookmark
                          className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}

                    <button
                      type="button"
                      tabIndex={dupIndex === 1 ? -1 : 0}
                      onClick={() => onSelectPerfume(item)}
                      className="flex flex-1 flex-col text-left cursor-pointer"
                    >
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
                        <span className="absolute right-2.5 top-2.5 text-[9px] font-semibold tracking-[0.14em] text-[#5E564E] uppercase">
                          {item.region}
                        </span>
                      </div>

                      <div className="flex w-full flex-1 flex-col justify-between border-t border-[#F2ECE3] bg-[#FCFBF9] px-3.5 py-3">
                        <div>
                          <p className="truncate text-[9.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                            {item.brand}
                          </p>
                          <p className="mt-0.5 truncate font-serif text-[17px] font-medium leading-snug text-[#1C1917] transition-colors group-hover:text-[#A84A14]">
                            {item.name}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[10.5px] text-[#5E564E]">
                          <span className="truncate">{item.aromaTags[0] || item.aromaFamily}</span>
                          <span className="shrink-0 font-medium text-[#A84A14] opacity-0 transition-opacity group-hover:opacity-100">
                            + Tambah
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-3 max-w-6xl px-4 text-center text-[11.5px] text-[#5E564E] sm:px-6 lg:px-8">
        Arahkan kursor untuk menjeda, atau klik botol mana saja untuk langsung menambahkannya ke
        koleksi Anda.
      </p>
    </section>
    </Reveal>
  );
}
