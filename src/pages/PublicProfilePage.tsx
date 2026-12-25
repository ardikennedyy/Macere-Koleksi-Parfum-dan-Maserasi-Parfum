import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Share2, Star } from 'lucide-react';
import { fetchPublicProfile } from '../lib/publicProfile';
import { useToast } from '../context/ToastContext';
import { Reveal } from '../components/Reveal';
import type { PublicCollectorProfile } from '../types/perfume';

export function PublicProfilePage() {
  const { uid } = useParams<{ uid: string }>();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<PublicCollectorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!uid) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await fetchPublicProfile(uid);
        if (active) setProfile(res);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [uid]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Tautan profil kolektor disalin.');
    } catch {
      showToast('Gagal menyalin tautan.', 'info');
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      {/* Minimal Editorial Public Header */}
      <header className="border-b border-[#E7E0D6] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="font-serif text-2xl font-semibold tracking-[-0.02em] text-[#1C1917]">
            Maceré
          </Link>
          <div className="flex items-center gap-3">
            {profile && (
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#DFD7CC] bg-white px-3 py-1.5 text-[11px] font-medium text-[#44403C] hover:border-[#1C1917] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bagikan</span>
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#1C1917] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] text-[#FAF8F5] uppercase hover:bg-[#A84A14]"
            >
              <span>Buka Maceré</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-6">
            <div className="h-28 animate-pulse rounded-xl border border-[#E7E0D6] bg-white" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-xl border border-[#E7E0D6] bg-white" />
              ))}
            </div>
          </div>
        ) : !profile ? (
          <section className="mx-auto max-w-lg rounded-xl border border-[#E7E0D6] bg-white p-8 text-center">
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              ARSIP KOLEKTOR
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#1C1917]">
              Profil tidak ditemukan atau bersifat pribadi.
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#5E564E]">
              Kolektor ini belum mengaktifkan tampilan rak publik, atau tautan yang Anda buka
              sudah tidak aktif.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-[4px] bg-[#1C1917] px-5 py-2.5 text-[11.5px] font-medium tracking-[0.14em] text-[#FAF8F5] uppercase hover:bg-[#A84A14]"
            >
              <span>Masuk ke Maceré</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
        ) : (
          <div className="animate-editorial">
            {/* Collector Dossier Header */}
            <section className="flex flex-col justify-between gap-6 border-b border-[#E7E0D6] pb-8 sm:flex-row sm:items-end">
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DFD7CC] bg-white font-serif text-xl font-medium text-[#1C1917]">
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt={profile.displayName}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span>{profile.displayName.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
                    RAK KOLEKSI PUBLIK{profile.city ? ` · ${profile.city}` : ''}
                  </p>
                  <h1 className="mt-1 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1C1917] sm:text-4xl">
                    {profile.displayName}
                  </h1>
                  {profile.bio && (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5E564E]">
                      {profile.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="inline-grid grid-cols-2 divide-x divide-[#EFEAE2] rounded-xl border border-[#E5DDD2] bg-white p-1.5">
                <div className="px-4 py-2">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                    Total Koleksi
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[#1C1917]">
                    {profile.bottleCount}{' '}
                    <span className="font-sans text-[11px] font-normal text-[#7A7168]">botol</span>
                  </p>
                </div>
                <div className="px-4 py-2">
                  <p className="text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                    Karakter Utama
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium text-[#A84A14]">
                    {profile.topFamily || '—'}
                  </p>
                </div>
              </div>
            </section>

            {/* Uniform Bottle Shelf Grid */}
            {profile.showcase.length === 0 ? (
              <p className="mt-10 text-center text-sm text-[#5E564E]">
                Rak koleksi ini belum memiliki botol yang ditampilkan.
              </p>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {profile.showcase.map((bottle, idx) => (
                  <Reveal key={`${bottle.brand}-${bottle.name}-${idx}`} delayMs={(idx % 8) * 55}>
                  <article
                    className="flex h-full flex-col overflow-hidden rounded-xl border border-[#E7E0D6] bg-white"
                  >
                    <div className="relative flex h-48 items-center justify-center bg-white p-5">
                      <div className="flex h-36 w-28 items-center justify-center overflow-hidden rounded-md">
                        <img
                          src={bottle.imageUrl}
                          alt={`${bottle.brand} ${bottle.name}`}
                          loading="lazy"
                          className="h-full w-full object-contain"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              '/images/bottles/amber-warm.jpg';
                          }}
                        />
                      </div>
                      <span className="absolute right-3 top-3 text-[9px] font-semibold tracking-[0.14em] text-[#5E564E] uppercase">
                        {bottle.region}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between border-t border-[#F2ECE3] bg-[#FCFBF9] p-4">
                      <div>
                        <p className="truncate text-[9.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                          {bottle.brand}
                        </p>
                        <h2 className="mt-0.5 truncate font-serif text-lg font-medium text-[#1C1917]">
                          {bottle.name}
                        </h2>
                        <p className="mt-0.5 truncate text-[11px] text-[#5E564E]">
                          {bottle.concentration}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#EFEAE2] pt-2.5 text-[11px]">
                        <span className="text-[#5E564E]">{bottle.aromaFamily}</span>
                        {typeof bottle.personalRating === 'number' && bottle.personalRating > 0 ? (
                          <span className="inline-flex items-center gap-0.5 font-medium text-[#A84A14]">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                            <span>{bottle.personalRating}/5</span>
                          </span>
                        ) : (
                          <span className="text-[10.5px] text-[#7A7168]">
                            {bottle.status === 'siap_pakai' ? 'Siap Pakai' : 'Maserasi'}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
