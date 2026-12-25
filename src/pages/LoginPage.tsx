import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console.';
    case 'auth/popup-blocked':
      return 'Popup login Google diblokir oleh browser. Izinkan popup lalu coba lagi.';
    case 'auth/popup-closed-by-user':
      return 'Jendela login Google ditutup sebelum selesai.';
    case 'auth/unauthorized-domain':
      return 'Domain ini belum terdaftar di Authorized domains Firebase.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak cocok.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk dengan akun tersebut.';
    case 'auth/weak-password':
      return 'Kata sandi minimal 6 karakter.';
    default: {
      const msg = err instanceof Error ? err.message : 'Autentikasi gagal. Periksa kembali data Anda.';
      return msg.replace('Firebase: ', '');
    }
  }
}

interface LoginPageProps {
  initialMode?: 'login' | 'register';
}

export function LoginPage({ initialMode = 'login' }: LoginPageProps) {
  const { loginWithEmail, registerWithEmail, resetPassword, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else if (mode === 'register') {
        await registerWithEmail(name, email, password);
      } else {
        await resetPassword(email);
        setInfo(
          'Tautan pengaturan ulang kata sandi telah dikirim ke email Anda. Periksa kotak masuk atau folder spam.',
        );
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#FAF8F5] lg:grid-cols-12">
      {/* Left: Full-Bleed Atmospheric Perfume Photograph (Aesop / Diptyque style) */}
      <aside className="relative hidden overflow-hidden bg-[#1C1917] lg:col-span-6 lg:block">
        <img
          src="/images/bottles/oud-royal.jpg"
          alt="Maceré — Arsip Perfumeri"
          width={1024}
          height={1024}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />

        {/* Subtle editorial scrims for legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1C1917]/45 via-transparent to-[#1C1917]/75"
        />

        {/* Top-left wordmark */}
        <div className="absolute left-10 top-9">
          <span className="font-serif text-[28px] font-medium tracking-[-0.01em] text-[#FAF8F5]">
            Maceré
          </span>
        </div>

        {/* Bottom-left editorial colophon */}
        <div className="absolute bottom-10 left-10 right-10">
          <p className="max-w-sm font-serif text-xl font-normal italic leading-relaxed text-[#FAF8F5]/95">
            “Setiap botol memiliki ritme pematangannya sendiri.”
          </p>
          <p className="mt-3 text-[10px] font-medium tracking-[0.26em] text-[#FAF8F5]/75 uppercase">
            Arsip Perfumeri · Eropa · Timur Tengah · Indonesia
          </p>
        </div>
      </aside>

      {/* Right: Unboxed Architectural Auth Canvas */}
      <main className="animate-editorial flex flex-col justify-between px-6 py-10 sm:px-12 lg:col-span-6 lg:px-16">
        {/* Top Bar: Back to Landing + Mobile Wordmark */}
        <div className="mx-auto flex w-full max-w-[360px] items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E564E] transition-colors hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
          <span className="font-serif text-xl font-medium text-[#1C1917] lg:hidden">Maceré</span>
        </div>

        {/* Center Unboxed Form */}
        <div className="mx-auto my-auto w-full max-w-[360px] py-10">
          <p className="text-[10px] font-semibold tracking-[0.26em] text-[#A84A14] uppercase">
            {mode === 'login'
              ? 'RUANG KOLEKSI PRIBADI'
              : mode === 'register'
                ? 'BUAT AKUN BARU'
                : 'PEMULIHAN AKUN'}
          </p>
          <h1 className="mt-2.5 font-serif text-4xl font-medium leading-[1.12] tracking-[-0.015em] text-[#1C1917]">
            {mode === 'login' ? 'Masuk' : mode === 'register' ? 'Daftar' : 'Atur Ulang Sandi'}
          </h1>
          <p className="mt-2.5 text-[13px] leading-relaxed text-[#5E564E]">
            {mode === 'login'
              ? 'Lanjutkan pencatatan koleksi parfum dan jurnal maserasi Anda.'
              : mode === 'register'
                ? 'Mulai arsip parfum pribadi dengan sinkronisasi real-time.'
                : 'Masukkan email terdaftar Anda untuk menerima tautan pemulihan kata sandi.'}
          </p>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-9 space-y-6">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-[10px] font-semibold tracking-[0.2em] text-[#5E564E] uppercase"
                >
                  Nama Lengkap
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="mt-1.5 w-full border-b border-[#D6CEC2] bg-transparent py-2 text-sm text-[#1C1917] placeholder-[#9A9086] transition-colors focus:border-[#1C1917] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-[10px] font-semibold tracking-[0.2em] text-[#5E564E] uppercase"
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="mt-1.5 w-full border-b border-[#D6CEC2] bg-transparent py-2 text-sm text-[#1C1917] placeholder-[#9A9086] transition-colors focus:border-[#1C1917] focus:outline-none"
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-[10px] font-semibold tracking-[0.2em] text-[#5E564E] uppercase"
                >
                  Kata Sandi
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full border-b border-[#D6CEC2] bg-transparent py-2 pr-9 text-sm text-[#1C1917] placeholder-[#9A9086] transition-colors focus:border-[#1C1917] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-pressed={showPassword}
                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[#5E564E] transition-colors hover:text-[#1C1917] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {mode === 'login' && (
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setError(null);
                        setInfo(null);
                      }}
                      className="text-[11.5px] text-[#5E564E] transition-colors hover:text-[#A84A14] cursor-pointer"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                )}
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs leading-relaxed text-[#B42318]">
                {error}
              </p>
            )}

            {info && (
              <p
                role="status"
                className="border-l-2 border-[#1B6B42] bg-[#E8F5ED]/60 px-3 py-2 text-xs leading-relaxed text-[#1B6B42]"
              >
                {info}
              </p>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="tactile-press w-full rounded-[4px] bg-[#1C1917] py-3 text-[11.5px] font-medium tracking-[0.18em] text-[#FAF8F5] uppercase transition-colors hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk'
                    : mode === 'register'
                      ? 'Buat Akun'
                      : 'Kirim Tautan Reset'}
              </button>

              {mode !== 'reset' && (
                <button
                  type="button"
                  onClick={() => void handleGoogle()}
                  disabled={submitting}
                  className="tactile-press flex w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#D6CEC2] bg-transparent py-2.5 text-[12.5px] font-medium text-[#1C1917] transition-colors hover:border-[#1C1917] disabled:opacity-60 cursor-pointer"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.71-4.95H1.3v3.09A12 12 0 0 0 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28V6.63H1.3A12 12 0 0 0 0 12c0 1.94.46 3.77 1.3 5.37l3.99-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.63l3.99 3.09c.94-2.84 3.59-4.95 6.71-4.95z"
                    />
                  </svg>
                  <span>Lanjutkan dengan Google</span>
                </button>
              )}
            </div>
          </form>

          <p className="mt-8 text-xs text-[#5E564E]">
            {mode === 'login'
              ? 'Belum memiliki akun?'
              : mode === 'register'
                ? 'Sudah memiliki akun?'
                : 'Ingat kata sandi Anda?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError(null);
                setInfo(null);
              }}
              className="font-medium text-[#1C1917] underline underline-offset-4 transition-colors hover:text-[#A84A14] cursor-pointer"
            >
              {mode === 'login' ? 'Daftar sekarang' : 'Kembali masuk'}
            </button>
          </p>
        </div>

        {/* Quiet Bottom Copyright */}
        <p className="mx-auto w-full max-w-[360px] text-[10.5px] tracking-[0.12em] text-[#5E564E] uppercase">
          Maceré · Koleksi &amp; Maserasi Pribadi
        </p>
      </main>
    </div>
  );
}
