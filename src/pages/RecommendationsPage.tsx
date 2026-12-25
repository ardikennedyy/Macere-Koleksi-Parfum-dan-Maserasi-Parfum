import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Shuffle, Trash2, X } from 'lucide-react';
import { generateLayeringIdeas, pickScentOfTheDay } from '../lib/recommendations';
import { Reveal } from '../components/Reveal';
import { CompareStudio } from '../components/CompareStudio';
import type {
  CatalogPerfume,
  SavedLayeringRecipe,
  UserPerfume,
  WeatherMood,
} from '../types/perfume';

interface RecommendationsPageProps {
  items: UserPerfume[];
  catalog: CatalogPerfume[];
  savedRecipes: SavedLayeringRecipe[];
  onAddRecipe: (recipe: Omit<SavedLayeringRecipe, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteRecipe: (id: string) => Promise<void>;
}

const MOODS: WeatherMood[] = ['Panas', 'Hujan', 'Hangout', 'Formal'];

export function RecommendationsPage({
  items,
  catalog,
  savedRecipes,
  onAddRecipe,
  onDeleteRecipe,
}: RecommendationsPageProps) {
  const [activeView, setActiveView] = useState<'rekomendasi' | 'bandingkan'>('rekomendasi');
  const [selectedMood, setSelectedMood] = useState<WeatherMood>('Panas');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [lastPickedId, setLastPickedId] = useState<string | undefined>(undefined);

  // Custom layering builder state
  const [builderOpen, setBuilderOpen] = useState(false);
  const [recipeTitle, setRecipeTitle] = useState('SIGNATURE MALAM');
  const [baseId, setBaseId] = useState('');
  const [topperId, setTopperId] = useState('');
  const [recipeNote, setRecipeNote] = useState('');
  const [savingRecipe, setSavingRecipe] = useState(false);

  const pickerPool = useMemo(() => {
    const userEntries = items.map((p) => ({
      id: `col:${p.id}`,
      brand: p.brand,
      name: p.name,
      imageUrl: p.imageUrl,
      label: `[Koleksi] ${p.brand} — ${p.name}`,
    }));
    const catalogEntries = catalog.map((c) => ({
      id: `cat:${c.id}`,
      brand: c.brand,
      name: c.name,
      imageUrl: c.imageUrl,
      label: `${c.brand} — ${c.name}`,
    }));
    return [...userEntries, ...catalogEntries];
  }, [items, catalog]);

  async function handleSaveRecipe(e: FormEvent) {
    e.preventDefault();
    const chosenBase = pickerPool.find((p) => p.id === baseId) ?? pickerPool[0];
    const chosenTopper = pickerPool.find((p) => p.id === topperId) ?? pickerPool[1] ?? pickerPool[0];
    if (!chosenBase || !chosenTopper) return;

    setSavingRecipe(true);
    try {
      await onAddRecipe({
        categoryTitle: recipeTitle.trim().toUpperCase() || 'RACIKAN PRIBADI',
        base: {
          id: chosenBase.id,
          brand: chosenBase.brand,
          name: chosenBase.name,
          imageUrl: chosenBase.imageUrl,
        },
        topper: {
          id: chosenTopper.id,
          brand: chosenTopper.brand,
          name: chosenTopper.name,
          imageUrl: chosenTopper.imageUrl,
        },
        description:
          recipeNote.trim() ||
          `Paduan personal antara ${chosenBase.name} sebagai dasar dan ${chosenTopper.name} sebagai sentuhan akhir.`,
      });
      setRecipeNote('');
      setBuilderOpen(false);
    } finally {
      setSavingRecipe(false);
    }
  }

  const recommendation = useMemo(() => {
    void shuffleSeed;
    return pickScentOfTheDay(items, catalog, selectedMood, { excludeId: lastPickedId });
  }, [items, catalog, selectedMood, shuffleSeed, lastPickedId]);

  const layeringPairs = useMemo(
    () => generateLayeringIdeas(items, catalog),
    [items, catalog],
  );

  function handlePickRandom() {
    setLastPickedId(recommendation?.perfume.id);
    setShuffleSeed((s) => s + 1);
  }

  return (
    <main className="animate-editorial mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial Masthead */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
            KURASI HARIAN
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1E1B18] sm:text-[40px] sm:leading-[1.12]">
            Rekomendasi &amp; Layering
          </h1>
        </div>

        <p className="max-w-md text-[13px] leading-relaxed text-[#6E665E] lg:text-right">
          Temukan aroma yang selaras dengan suasana hari ini, padukan dua parfum, atau bandingkan
          karakter dua botol secara langsung.
        </p>
      </div>

      {/* Architectural Hairline Mode Switcher */}
      <div className="mt-7 flex items-center gap-7 border-b border-[#E7E0D6]">
        {[
          { key: 'rekomendasi' as const, label: 'Rekomendasi & Layering' },
          { key: 'bandingkan' as const, label: 'Bandingkan 2 Parfum' },
        ].map((t) => {
          const active = activeView === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveView(t.key)}
              className={`relative pb-3 text-[13px] tracking-[0.01em] transition-colors cursor-pointer ${
                active ? 'font-medium text-[#1C1917]' : 'text-[#5E564E] hover:text-[#1C1917]'
              }`}
            >
              {t.label}
              {active && <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#A84A14]" />}
            </button>
          );
        })}
      </div>

      {activeView === 'bandingkan' ? (
        <CompareStudio items={items} catalog={catalog} />
      ) : (
        <>
      {/* Featured Editorial Spread: SCENT OF THE DAY */}
      <section className="mt-8 overflow-hidden rounded-2xl border border-[#E7E0D6] bg-white">
        <div className="grid lg:grid-cols-12">
          {/* Left: Curation Controls & Selected Scent */}
          <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
                  SCENT OF THE DAY
                </span>
                <span className="text-xs text-[#8E857B]">Suasana: {selectedMood}</span>
              </div>

              <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.01em] text-[#1E1B18]">
                Pilihan Aroma Hari Ini
              </h2>

              {/* Underlined Architectural Mood Selector */}
              <div className="mt-6 flex items-center gap-6 border-b border-[#EFEAE2]">
                {MOODS.map((mood) => {
                  const active = selectedMood === mood;
                  return (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => {
                        setSelectedMood(mood);
                        setLastPickedId(undefined);
                      }}
                      className={`relative pb-3 text-[13px] tracking-[0.01em] transition-colors cursor-pointer ${
                        active
                          ? 'font-medium text-[#1E1B18]'
                          : 'font-normal text-[#7A7168] hover:text-[#1E1B18]'
                      }`}
                    >
                      {mood}
                      <span
                        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] transition-opacity ${
                          active ? 'bg-[#A84A14] opacity-100' : 'opacity-0'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {recommendation && (
                <div className="mt-6">
                  <div className="flex items-center gap-2.5">
                    <p className="text-[10.5px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                      {recommendation.perfume.brand}
                    </p>
                    {!recommendation.perfume.inCollection && (
                      <span className="text-[11px] italic text-[#A84A14]">
                        • Referensi Master Katalog
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-serif text-[26px] font-medium leading-snug text-[#1E1B18]">
                    {recommendation.perfume.inCollection ? (
                      <Link
                        to={`/parfum/${recommendation.perfume.id}`}
                        className="group inline-flex items-center gap-1.5 transition-colors hover:text-[#A84A14]"
                      >
                        <span>{recommendation.perfume.name}</span>
                        <ArrowUpRight className="h-4 w-4 text-[#9A9086] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A84A14]" />
                      </Link>
                    ) : (
                      recommendation.perfume.name
                    )}
                  </h3>

                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#575049]">
                    {recommendation.perfume.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {recommendation.perfume.notes.map((note) => (
                      <span
                        key={note}
                        className="rounded-full border border-[#EAE4DB] bg-[#FAF8F5] px-3 py-1 text-xs text-[#3B3530]"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {recommendation && (
              <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#F0EAE0] pt-6">
                <button
                  type="button"
                  onClick={handlePickRandom}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1E1B18] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#A84A14] cursor-pointer"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span>Pilih Acak</span>
                </button>
                <span className="text-xs text-[#7A7168]">
                  {recommendation.readyCount > 0
                    ? `Dari ${recommendation.readyCount} botol siap pakai di koleksi Anda`
                    : `Dari ${catalog.length} parfum di Master Katalog`}
                </span>
              </div>
            )}
          </div>

          {/* Right: Warm Gallery Showcase Panel */}
          <div className="flex items-center justify-center border-t border-[#ECE6DD] bg-[#F7F3EC] p-8 sm:p-10 lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="w-full max-w-xs overflow-hidden rounded-xl border border-[#E5DDD2] bg-white p-6">
              <img
                src={recommendation?.perfume.imageUrl || '/images/bottles/fresh-clear.jpg'}
                alt={recommendation?.perfume.name || 'Scent of the Day'}
                className="aspect-square w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/images/bottles/fresh-clear.jpg';
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: IDE LAYERING */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E7E0D6] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              EKSPLORASI AROMA
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium tracking-[-0.01em] text-[#1E1B18]">
              Ide Layering &amp; Resep Anda
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <p className="hidden text-xs text-[#7A7168] md:block">
              Paduan teruji antara aroma dasar dan sentuhan akhir.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!baseId && pickerPool[0]) setBaseId(pickerPool[0].id);
                if (!topperId && pickerPool[1]) setTopperId(pickerPool[1].id);
                setBuilderOpen((prev) => !prev);
              }}
              className="tactile-press inline-flex items-center gap-1.5 rounded-full border border-[#1C1917] px-4 py-1.5 text-xs font-medium text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-white cursor-pointer"
            >
              {builderOpen ? (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tutup Racikan</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Racik Layering Sendiri</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Inline Editorial Layering Builder */}
        {builderOpen && (
          <form
            onSubmit={(e) => void handleSaveRecipe(e)}
            className="animate-editorial mt-6 rounded-2xl border border-[#E7E0D6] bg-white p-6"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                  Nama Suasana / Judul Resep
                </label>
                <input
                  type="text"
                  required
                  value={recipeTitle}
                  onChange={(e) => setRecipeTitle(e.target.value)}
                  placeholder="Mis. MALAM HANGAT"
                  className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1C1917] focus:border-[#A84A14] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                  Parfum Base (Semprot Pertama)
                </label>
                <select
                  value={baseId}
                  onChange={(e) => setBaseId(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14] focus:bg-white"
                >
                  {pickerPool.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                  Parfum Topper (Sentuhan Akhir)
                </label>
                <select
                  value={topperId}
                  onChange={(e) => setTopperId(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1C1917] focus:border-[#A84A14] focus:bg-white"
                >
                  {pickerPool.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className="mb-1.5 block text-xs font-medium text-[#44403C]">
                  Catatan Karakter Paduan
                </label>
                <input
                  type="text"
                  value={recipeNote}
                  onChange={(e) => setRecipeNote(e.target.value)}
                  placeholder="Mis. 2 semprot base di leher + 1 semprot topper di pakaian untuk kesan elegan."
                  className="w-full rounded-xl border border-[#E5DDD2] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1C1917] focus:border-[#A84A14] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={savingRecipe}
                className="tactile-press shrink-0 rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
              >
                {savingRecipe ? 'Menyimpan...' : 'Simpan Resep'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-7 grid gap-6 md:grid-cols-3">
          {/* User's Saved Custom Recipes First */}
          {savedRecipes.map((recipe) => (
            <Reveal key={recipe.id}>
              <article className="tactile-press flex h-full flex-col justify-between rounded-2xl border border-[#DFC7AE] bg-white p-5 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-18px_rgba(28,25,23,0.22)]">
                <div>
                  <div className="flex items-center justify-between border-b border-[#F2ECE3] pb-3">
                    <span className="text-[10.5px] font-semibold tracking-[0.18em] text-[#A84A14] uppercase">
                      {recipe.categoryTitle}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-medium text-[#5E564E]">Resep Anda</span>
                      <button
                        type="button"
                        onClick={() => void onDeleteRecipe(recipe.id)}
                        aria-label="Hapus resep layering"
                        className="text-[#8E857B] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="relative mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3 text-center">
                      <span className="text-[9.5px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                        BASE
                      </span>
                      <div className="mt-2 flex items-center justify-center overflow-hidden rounded-lg border border-[#EFEAE2] bg-white p-2">
                        <img
                          src={recipe.base.imageUrl}
                          alt={recipe.base.name}
                          className="aspect-square w-full object-contain"
                        />
                      </div>
                      <p className="mt-2.5 truncate text-[10.5px] text-[#8E857B]">
                        {recipe.base.brand}
                      </p>
                      <p className="truncate font-serif text-sm font-medium text-[#1E1B18]">
                        {recipe.base.name}
                      </p>
                    </div>

                    <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E7E0D6] bg-white font-serif text-xs text-[#A84A14]">
                      +
                    </span>

                    <div className="rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3 text-center">
                      <span className="text-[9.5px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                        TOPPER
                      </span>
                      <div className="mt-2 flex items-center justify-center overflow-hidden rounded-lg border border-[#EFEAE2] bg-white p-2">
                        <img
                          src={recipe.topper.imageUrl}
                          alt={recipe.topper.name}
                          className="aspect-square w-full object-contain"
                        />
                      </div>
                      <p className="mt-2.5 truncate text-[10.5px] text-[#8E857B]">
                        {recipe.topper.brand}
                      </p>
                      <p className="truncate font-serif text-sm font-medium text-[#1E1B18]">
                        {recipe.topper.name}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 border-t border-[#F2ECE3] pt-3.5 font-serif text-[13px] italic leading-relaxed text-[#575049]">
                  “{recipe.description}”
                </p>
              </article>
            </Reveal>
          ))}

          {/* Curated Expert Pairings */}
          {layeringPairs.map((pair, idx) => (
            <Reveal key={pair.id} delayMs={idx * 90}>
              <article className="tactile-press flex h-full flex-col justify-between rounded-2xl border border-[#E7E0D6] bg-white p-5 hover:-translate-y-0.5 hover:border-[#CFC5B8] hover:shadow-[0_12px_28px_-18px_rgba(28,25,23,0.22)]">
              <div>
                <div className="flex items-baseline justify-between border-b border-[#F2ECE3] pb-3">
                  <span className="text-[10.5px] font-semibold tracking-[0.18em] text-[#A84A14] uppercase">
                    {pair.categoryTitle}
                  </span>
                  <span className="font-serif text-xs italic text-[#9A9086]">
                    0{idx + 1}
                  </span>
                </div>

                <div className="relative mt-4 grid grid-cols-2 gap-3">
                  {/* BASE */}
                  <div className="rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3 text-center">
                    <span className="text-[9.5px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                      BASE
                    </span>
                    <div className="mt-2 flex items-center justify-center overflow-hidden rounded-lg border border-[#EFEAE2] bg-white p-2">
                      <img
                        src={pair.base.imageUrl}
                        alt={pair.base.name}
                        className="aspect-square w-full object-contain"
                      />
                    </div>
                    <p className="mt-2.5 truncate text-[10.5px] text-[#8E857B]">
                      {pair.base.brand}
                    </p>
                    <p className="truncate font-serif text-sm font-medium text-[#1E1B18]">
                      {pair.base.name}
                    </p>
                  </div>

                  {/* Subtle + connector */}
                  <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E7E0D6] bg-white font-serif text-xs text-[#A84A14]">
                    +
                  </span>

                  {/* TOPPER */}
                  <div className="rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] p-3 text-center">
                    <span className="text-[9.5px] font-semibold tracking-[0.18em] text-[#8E857B] uppercase">
                      TOPPER
                    </span>
                    <div className="mt-2 flex items-center justify-center overflow-hidden rounded-lg border border-[#EFEAE2] bg-white p-2">
                      <img
                        src={pair.topper.imageUrl}
                        alt={pair.topper.name}
                        className="aspect-square w-full object-contain"
                      />
                    </div>
                    <p className="mt-2.5 truncate text-[10.5px] text-[#8E857B]">
                      {pair.topper.brand}
                    </p>
                    <p className="truncate font-serif text-sm font-medium text-[#1E1B18]">
                      {pair.topper.name}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-4 border-t border-[#F2ECE3] pt-3.5 font-serif text-[13px] italic leading-relaxed text-[#575049]">
                “{pair.description}”
              </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
        </>
      )}
    </main>
  );
}
