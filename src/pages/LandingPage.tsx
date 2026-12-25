import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Reveal } from '../components/Reveal';

const SHOWCASE_BOTTLES = [
  {
    brand: 'LATTAFA',
    name: 'Khamrah',
    region: 'Timur Tengah',
    notes: 'Cinnamon · Dates · Vanilla',
    img: '/images/promo/khamrah.jpg',
  },
  {
    brand: 'LE LABO',
    name: 'Santal 33',
    region: 'Eropa',
    notes: 'Sandalwood · Cardamom · Iris',
    img: '/images/promo/santal33.jpg',
  },
  {
    brand: 'MYKONOS',
    name: 'Constantine',
    region: 'Indonesia',
    notes: 'Cardamom · Lavender · Amberwood',
    img: '/images/promo/constantine.jpg',
  },
];

const FEATURES = [
  {
    index: '01',
    title: 'Master Katalog 177+ Parfum Nyata',
    description:
      'Catat koleksi Anda dari katalog Eropa, Timur Tengah, hingga 53+ varian Mykonos dan brand lokal Indonesia—lengkap dengan piramida Top, Middle, & Base Notes.',
  },
  {
    index: '02',
    title: 'Tracker Maserasi Otomatis',
    description:
      'Pantau hitung mundur hari pematangan, estimasi tanggal siap pakai, panduan tiap fase maserasi, dan jurnal evolusi aroma dari semprotan pertama.',
  },
  {
    index: '03',
    title: 'Studio Layering, Compare & Scent Calendar',
    description:
      'Dapatkan rekomendasi sesuai suasana, bandingkan dua parfum berdampingan sebelum membeli, serta rekam riwayat pemakaian harian dan sisa cairan botol.',
  },
  {
    index: '04',
    title: 'Bursa Parfum & Rak Koleksi Publik',
    description:
      'Jual beli botol baru, preloved, atau decant langsung via WhatsApp, baca ulasan kolektor lain, dan bagikan tautan rak koleksi publik Anda.',
  },
];

export function LandingPage() {
  const { enterDemoMode } = useAuth();
  const navigate = useNavigate();

  function handleTryDemo() {
    enterDemoMode();
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      {/* Minimal Architectural Header */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D6] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-baseline gap-2.5">
            <span className="font-serif text-[26px] font-semibold leading-none tracking-[-0.02em] text-[#1C1917]">
              Maceré
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.22em] text-[#5E564E] uppercase sm:inline">
              Archive
            </span>
          </Link>

          <nav aria-label="Navigasi beranda" className="hidden items-center gap-8 md:flex">
            <a
              href="#fitur"
              className="text-[13px] text-[#5E564E] transition-colors hover:text-[#1C1917]"
            >
              Fitur Utama
            </a>
            <a
              href="#katalog"
              className="text-[13px] text-[#5E564E] transition-colors hover:text-[#1C1917]"
            >
              Katalog Dunia
            </a>
            <a
              href="#mulai"
              className="text-[13px] text-[#5E564E] transition-colors hover:text-[#1C1917]"
            >
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/masuk"
              className="px-2.5 py-1.5 text-xs font-medium text-[#44403C] transition-colors hover:text-[#1C1917]"
            >
              Masuk
            </Link>
            <Link
              to="/daftar"
              className="tactile-press inline-flex items-center gap-1.5 rounded-[4px] bg-[#1C1917] px-3.5 py-2 text-[11px] font-medium tracking-[0.12em] text-[#FAF8F5] uppercase transition-colors hover:bg-[#A84A14]"
            >
              <span>Mulai Gratis</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Editorial Hero Spread */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left: Clear Value Proposition */}
            <div className="animate-editorial lg:col-span-6">
              <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#A84A14] uppercase">
                ARSIP PERFUMERI PRIBADI &amp; KOMUNITAS
              </p>
              <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.1] tracking-[-0.02em] text-[#1C1917] sm:text-5xl lg:text-[54px]">
                Catat koleksi parfum, pantau maserasi, dan jelajahi komunitas aroma.
              </h1>
              <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-[#5E564E]">
                Maceré membantu kolektor parfum merapikan lemari botolnya dalam satu ruang
                digital—dari hitung mundur maserasi real-time, studio layering &amp; perbandingan
                aroma, hingga Bursa Parfum antar kolektor.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/daftar"
                  className="tactile-press inline-flex items-center gap-2 rounded-[4px] bg-[#1C1917] px-6 py-3 text-[11.5px] font-medium tracking-[0.16em] text-[#FAF8F5] uppercase transition-colors hover:bg-[#A84A14]"
                >
                  <span>Buat Akun Gratis</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="tactile-press inline-flex items-center gap-2 rounded-[4px] border border-[#1C1917] bg-white px-6 py-3 text-[11.5px] font-medium tracking-[0.14em] text-[#1C1917] uppercase transition-colors hover:bg-[#F5F1EA] cursor-pointer"
                >
                  <span>Coba Demo Tanpa Login</span>
                </button>
              </div>

              {/* Flat Architectural Trust Metrics */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E7E0D6] pt-6">
                <div>
                  <p className="font-serif text-2xl font-medium tabular-nums text-[#1C1917] sm:text-3xl">
                    177+
                  </p>
                  <p className="mt-1 text-[11px] text-[#5E564E]">Parfum Nyata</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-medium text-[#1C1917] sm:text-3xl">
                    Real-Time
                  </p>
                  <p className="mt-1 text-[11px] text-[#5E564E]">Sinkron Cloud</p>
                </div>
                <div>
                  <p className="font-serif text-2xl font-medium text-[#A84A14] sm:text-3xl">
                    Gratis
                  </p>
                  <p className="mt-1 text-[11px] text-[#5E564E]">Tanpa Langganan</p>
                </div>
              </div>
            </div>

            {/* Right: Live Preview Composition (Real Bottle + Maceration Card) */}
            <div className="fade-up-2 lg:col-span-6">
              <div className="rounded-2xl border border-[#E7E0D6] bg-white p-5 sm:p-7">
                <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-4">
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-[#5E564E] uppercase">
                    PRATINJAU TRACKER MASERASI
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A84A14]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />
                    Hari ke-18 / 30
                  </span>
                </div>

                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex h-44 w-full shrink-0 items-center justify-center rounded-xl border border-[#EFEAE2] bg-white p-4 sm:h-40 sm:w-36">
                    <img
                      src="/images/promo/turathi.jpg"
                      alt="Afnan Turathi Blue"
                      width={375}
                      height={500}
                      fetchPriority="high"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                      AFNAN · TIMUR TENGAH
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-medium text-[#1C1917]">
                      Turathi Blue
                    </h2>
                    <p className="mt-1 text-xs text-[#5E564E]">
                      100 ml · Batch #25A01 · Estimasi Siap 6 Jan
                    </p>

                    <div className="mt-4">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-medium text-[#44403C]">Progres Pematangan</span>
                        <span className="font-serif text-sm font-medium text-[#A84A14]">60%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE2]">
                        <div className="h-full w-[60%] rounded-full bg-[#A84A14]" />
                      </div>
                    </div>

                    <p className="mt-3.5 border-l-2 border-[#A84A14]/50 pl-3 text-[11.5px] leading-relaxed text-[#5E564E]">
                      “Citrus pembuka makin halus, dry-down amber woody mulai terasa lebih dalam.”
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Editorial Features Section */}
        <section id="fitur" className="border-t border-[#E7E0D6] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
                  MENGAPA MACERÉ
                </p>
                <h2 className="mt-2.5 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1C1917] sm:text-4xl">
                  Semua yang dibutuhkan kolektor parfum, rapi dalam satu tempat.
                </h2>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-8 sm:grid-cols-2">
              {FEATURES.map((feat, idx) => (
                <Reveal key={feat.index} delayMs={idx * 70}>
                  <article className="h-full border-t border-[#E7E0D6] pt-6">
                    <span className="font-serif text-sm italic text-[#A84A14]">{feat.index}</span>
                    <h3 className="mt-2 font-serif text-2xl font-medium text-[#1C1917]">
                      {feat.title}
                    </h3>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#5E564E]">
                      {feat.description}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Real Bottle Catalog Preview */}
        <section id="katalog" className="border-t border-[#E7E0D6] bg-[#FAF8F5] py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
                    KURASI LINTAS KAWASAN
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-medium text-[#1C1917] sm:text-4xl">
                    Dari Niche Eropa hingga Lokal Indonesia
                  </h2>
                </div>
                <Link
                  to="/daftar"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A84A14] hover:text-[#1C1917]"
                >
                  <span>Jelajahi 177+ Katalog</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {SHOWCASE_BOTTLES.map((bottle, idx) => (
                <Reveal key={bottle.name} delayMs={idx * 80}>
                  <article className="overflow-hidden rounded-xl border border-[#E7E0D6] bg-white">
                    <div className="relative flex h-56 items-center justify-center bg-white p-6">
                      <div className="flex h-44 w-36 items-center justify-center overflow-hidden rounded-md">
                        <img
                          src={bottle.img}
                          alt={`${bottle.brand} ${bottle.name}`}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="absolute right-4 top-3.5 text-[9.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                        {bottle.region}
                      </span>
                    </div>
                    <div className="border-t border-[#F2ECE3] bg-[#FCFBF9] p-5">
                      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
                        {bottle.brand}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-medium text-[#1C1917]">
                        {bottle.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#5E564E]">{bottle.notes}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Closing Architectural Band */}
        <section id="mulai" className="bg-[#1C1917] py-16 text-[#FAF8F5] lg:py-20">
          <Reveal>
            <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
              <p className="text-[10.5px] font-semibold tracking-[0.26em] text-[#E08A54] uppercase">
                SIAP DIMULAI DALAM 10 DETIK
              </p>
              <h2 className="mt-3 font-serif text-3xl font-medium leading-tight sm:text-5xl">
                Bangun arsip parfum pribadi Anda hari ini.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#D6CEC2]">
                Daftar gratis dengan email atau akun Google—data tersimpan aman dan tersinkron
                real-time di HP maupun laptop Anda.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/daftar"
                  className="tactile-press inline-flex items-center gap-2 rounded-[4px] bg-[#A84A14] px-7 py-3.5 text-[11.5px] font-medium tracking-[0.16em] text-[#FAF8F5] uppercase transition-colors hover:bg-[#C2591C]"
                >
                  <span>Buat Akun Gratis</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleTryDemo}
                  className="tactile-press inline-flex items-center gap-2 rounded-[4px] border border-[#FAF8F5]/25 px-7 py-3.5 text-[11.5px] font-medium tracking-[0.14em] text-[#FAF8F5] uppercase transition-colors hover:border-[#FAF8F5] cursor-pointer"
                >
                  <span>Coba Demo dulu</span>
                </button>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-[#E7E0D6] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-[11.5px] text-[#5E564E] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-serif text-sm font-medium text-[#1C1917]">
            Maceré{' '}
            <span className="font-sans text-[11px] font-normal text-[#5E564E]">
              — Arsip Koleksi &amp; Jurnal Maserasi
            </span>
          </p>
          <p>Eropa · Timur Tengah · Indonesia</p>
        </div>
      </footer>
    </div>
  );
}
