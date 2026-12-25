import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import type { CatalogPerfume, UserPerfume } from '../types/perfume';

interface CompareStudioProps {
  items: UserPerfume[];
  catalog: CatalogPerfume[];
}

type ComparablePerfume = {
  key: string;
  sourceLabel: string;
  brand: string;
  name: string;
  region: string;
  concentration: string;
  aromaFamily: string;
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  longevityScore: number;
  longevityLabel: string;
  sillageScore: number;
  sillageLabel: string;
  moments: { siang: boolean; malam: boolean; indoor: boolean; outdoor: boolean };
  weatherTags: string[];
  imageUrl: string;
};

export function CompareStudio({ items, catalog }: CompareStudioProps) {
  const pool = useMemo<ComparablePerfume[]>(() => {
    const col: ComparablePerfume[] = items.map((p) => ({
      key: `col:${p.id}`,
      sourceLabel: 'Koleksi Anda',
      brand: p.brand,
      name: p.name,
      region: p.region,
      concentration: p.concentration,
      aromaFamily: p.aromaFamily,
      topNotes: p.topNotes,
      middleNotes: p.middleNotes,
      baseNotes: p.baseNotes,
      longevityScore: p.longevityScore,
      longevityLabel: p.longevityLabel,
      sillageScore: p.sillageScore,
      sillageLabel: p.sillageLabel,
      moments: p.moments,
      weatherTags: p.weatherTags,
      imageUrl: p.imageUrl,
    }));
    const cat: ComparablePerfume[] = catalog.map((c) => ({
      key: `cat:${c.id}`,
      sourceLabel: 'Master Katalog',
      brand: c.brand,
      name: c.name,
      region: c.region,
      concentration: c.concentration,
      aromaFamily: c.aromaFamily,
      topNotes: c.topNotes,
      middleNotes: c.middleNotes,
      baseNotes: c.baseNotes,
      longevityScore: c.longevityScore,
      longevityLabel: c.longevityLabel,
      sillageScore: c.sillageScore,
      sillageLabel: c.sillageLabel,
      moments: c.moments,
      weatherTags: c.weatherTags,
      imageUrl: c.imageUrl,
    }));
    return [...col, ...cat];
  }, [items, catalog]);

  const [leftKey, setLeftKey] = useState<string>(() => pool[0]?.key || '');
  const [rightKey, setRightKey] = useState<string>(() => pool[1]?.key || pool[0]?.key || '');

  const left = pool.find((p) => p.key === leftKey) ?? pool[0];
  const right = pool.find((p) => p.key === rightKey) ?? pool[1] ?? pool[0];

  const sharedNotes = useMemo(() => {
    if (!left || !right) return new Set<string>();
    const leftSet = new Set(
      [...left.topNotes, ...left.middleNotes, ...left.baseNotes].map((n) => n.toLowerCase()),
    );
    const shared = new Set<string>();
    for (const n of [...right.topNotes, ...right.middleNotes, ...right.baseNotes]) {
      if (leftSet.has(n.toLowerCase())) shared.add(n.toLowerCase());
    }
    return shared;
  }, [left, right]);

  if (!left || !right) return null;

  function swapSides() {
    setLeftKey(right.key);
    setRightKey(left.key);
  }

  const sides = [
    { side: 'left' as const, perfume: left, value: left.key, setValue: setLeftKey },
    { side: 'right' as const, perfume: right, value: right.key, setValue: setRightKey },
  ];

  return (
    <section aria-label="Bandingkan Dua Parfum" className="mt-8 space-y-6">
      {/* Selector Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E7E0D6] bg-white p-5 md:flex-row md:items-end">
        <div className="flex-1">
          <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
            Parfum A
          </label>
          <select
            value={left.key}
            onChange={(e) => setLeftKey(e.target.value)}
            className="w-full rounded-[6px] border border-[#DFD7CC] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1C1917]"
          >
            {pool.map((p) => (
              <option key={p.key} value={p.key}>
                {p.sourceLabel === 'Koleksi Anda' ? '[Koleksi] ' : ''}
                {p.brand} — {p.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={swapSides}
          aria-label="Tukar posisi parfum"
          className="tactile-press inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[4px] border border-[#DFD7CC] bg-white px-3.5 text-xs font-medium text-[#44403C] hover:border-[#1C1917] hover:text-[#1C1917] cursor-pointer"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="md:hidden">Tukar</span>
        </button>

        <div className="flex-1">
          <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
            Parfum B
          </label>
          <select
            value={right.key}
            onChange={(e) => setRightKey(e.target.value)}
            className="w-full rounded-[6px] border border-[#DFD7CC] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1917] focus:border-[#1C1917]"
          >
            {pool.map((p) => (
              <option key={p.key} value={p.key}>
                {p.sourceLabel === 'Koleksi Anda' ? '[Koleksi] ' : ''}
                {p.brand} — {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Shared Notes Banner */}
      {sharedNotes.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-l-2 border-[#A84A14] bg-white px-4 py-3 text-xs text-[#44403C]">
          <span className="font-semibold text-[#1C1917]">Notes yang sama:</span>
          <span>
            {[...sharedNotes]
              .map((n) => n.charAt(0).toUpperCase() + n.slice(1))
              .join(' · ')}
          </span>
        </div>
      )}

      {/* Side-by-Side Comparison Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {sides.map(({ side, perfume }) => {
          const other = side === 'left' ? right : left;
          const winsLongevity = perfume.longevityScore > other.longevityScore;
          const winsSillage = perfume.sillageScore > other.sillageScore;

          return (
            <article
              key={side}
              className="flex flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white"
            >
              {/* Uniform Bottle Stage */}
              <div className="flex flex-col items-center border-b border-[#EFEAE2] bg-white px-6 py-6 text-center">
                <span className="text-[10px] font-semibold tracking-[0.18em] text-[#A84A14] uppercase">
                  {perfume.sourceLabel} · {perfume.region}
                </span>
                <div className="mt-4 flex h-44 w-36 items-center justify-center overflow-hidden rounded-md">
                  <img
                    src={perfume.imageUrl}
                    alt={`${perfume.brand} ${perfume.name}`}
                    className="h-full w-full object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = '/images/bottles/amber-warm.jpg';
                    }}
                  />
                </div>
                <p className="mt-4 text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                  {perfume.brand}
                </p>
                <h3 className="mt-0.5 font-serif text-2xl font-medium text-[#1C1917]">
                  {perfume.name}
                </h3>
                <p className="mt-1 text-xs text-[#5E564E]">
                  {perfume.concentration} · {perfume.aromaFamily}
                </p>
              </div>

              {/* Performance Comparison */}
              <div className="space-y-4 border-b border-[#EFEAE2] bg-[#FCFBF9] p-5">
                <div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[#44403C]">
                      Ketahanan {winsLongevity && <span className="text-[#A84A14]">· Lebih Awet</span>}
                    </span>
                    <span className="font-medium tabular-nums text-[#1C1917]">
                      {perfume.longevityScore}/10 ({perfume.longevityLabel})
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                    <div
                      className={`h-full rounded-full ${winsLongevity ? 'bg-[#A84A14]' : 'bg-[#1C1917]'}`}
                      style={{ width: `${perfume.longevityScore * 10}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="text-[#44403C]">
                      Sillage {winsSillage && <span className="text-[#A84A14]">· Lebih Kuat</span>}
                    </span>
                    <span className="font-medium tabular-nums text-[#1C1917]">
                      {perfume.sillageScore}/10 ({perfume.sillageLabel})
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                    <div
                      className={`h-full rounded-full ${winsSillage ? 'bg-[#A84A14]' : 'bg-[#1C1917]'}`}
                      style={{ width: `${perfume.sillageScore * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Notes Pyramid */}
              <div className="flex-1 space-y-3.5 p-5">
                {[
                  { label: 'Top Notes', notes: perfume.topNotes },
                  { label: 'Middle Notes', notes: perfume.middleNotes },
                  { label: 'Base Notes', notes: perfume.baseNotes },
                ].map((tier) => (
                  <div key={tier.label}>
                    <p className="text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                      {tier.label}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {tier.notes.map((n) => {
                        const isShared = sharedNotes.has(n.toLowerCase());
                        return (
                          <span
                            key={n}
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] ${
                              isShared
                                ? 'border-[#A84A14]/40 bg-[#FBF2E6] font-medium text-[#8C3B0E]'
                                : 'border-[#EAE4DB] bg-[#FAF8F5] text-[#44403C]'
                            }`}
                          >
                            {n}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Moments & Weather */}
                <div className="border-t border-[#F0EAE0] pt-3.5">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                    Momen &amp; Suasana
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[#44403C]">
                    {(
                      [
                        ['Siang', perfume.moments.siang],
                        ['Malam', perfume.moments.malam],
                        ['Indoor', perfume.moments.indoor],
                        ['Outdoor', perfume.moments.outdoor],
                      ] as const
                    )
                      .filter(([, active]) => active)
                      .map(([label]) => (
                        <span key={label} className="inline-flex items-center gap-1">
                          <Check className="h-3 w-3 text-[#A84A14]" aria-hidden="true" />
                          {label}
                        </span>
                      ))}
                    <span className="text-[#C5B9AA]">|</span>
                    <span>{perfume.weatherTags.join(' · ')}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
