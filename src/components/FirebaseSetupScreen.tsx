import { CheckCircle2, Flame, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function FirebaseSetupScreen() {
  const { enterDemoMode } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#A84A14] uppercase">
            KONFIGURASI FIREBASE
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#1E1B18]">
            Maceré
          </h1>
          <p className="mt-2 text-sm text-[#6E665E]">
            Hubungkan project Firebase Anda untuk mengaktifkan Login & sinkronisasi koleksi real-time,
            atau coba dulu langsung lewat Mode Pratinjau Lokal.
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE5DD] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-start gap-3 rounded-xl border border-[#F0DEC4] bg-[#FDF3E3]/70 p-4">
            <Flame className="mt-0.5 h-5 w-5 shrink-0 text-[#A84A14]" />
            <div className="text-sm text-[#5C3A1E]">
              <p className="font-semibold text-[#1E1B18]">File `.env.local` belum terisi</p>
              <p className="mt-1">
                Salin <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">.env.example</code> menjadi{' '}
                <code className="rounded bg-white/80 px-1.5 py-0.5 text-xs">.env.local</code> di folder project, lalu
                isi kredensial Web App dari Firebase Console Anda.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1E1B18]">
              Langkah Cepat Setup Firebase (~1 Menit)
            </h2>
            <ol className="space-y-3 text-sm text-[#4A433D]">
              <li className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A84A14]" />
                <span>
                  Buka <strong>Firebase Console</strong> → buat project baru (Spark Plan gratis).
                </span>
              </li>
              <li className="flex gap-3">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#A84A14]" />
                <span>
                  Masuk ke <strong>Authentication → Sign-in method</strong>, lalu aktifkan{' '}
                  <strong>Email/Password</strong> dan <strong>Google</strong>.
                </span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A84A14]" />
                <span>
                  Buat <strong>Cloud Firestore Database</strong>, lalu tempel isi file{' '}
                  <code className="rounded bg-[#F5F2EC] px-1.5 py-0.5 text-xs">firestore.rules</code> ke tab{' '}
                  <strong>Rules</strong> dan klik <strong>Publish</strong>.
                </span>
              </li>
            </ol>

            <pre className="overflow-x-auto rounded-xl border border-[#EAE5DD] bg-[#FAF8F5] p-4 text-xs leading-relaxed text-[#3B3530]">
{`VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...`}
            </pre>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#EAE5DD] pt-6 sm:flex-row">
            <p className="text-xs text-[#6E665E]">
              Ingin langsung melihat tampilan & mencoba semua fitur sebelum setup Firebase?
            </p>
            <button
              type="button"
              onClick={enterDemoMode}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#A84A14] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8E3D0F] sm:w-auto cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Coba Mode Pratinjau Lokal</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
