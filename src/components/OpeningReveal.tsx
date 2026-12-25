import { useEffect, useState } from 'react';

export function OpeningReveal() {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
    return 'loading';
  });

  useEffect(() => {
    if (phase !== 'loading') return;

    const totalDuration = 1250; // ms for 0 -> 100 smooth ease-out count
    const startTime = performance.now();
    let rafId = 0;
    let exitTimer = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / totalDuration);
      // Cubic ease-out for silky deceleration near 100%
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => {
          setPhase('exiting');
          doneTimer = window.setTimeout(() => {
            setPhase('done');
          }, 740);
        }, 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'done') return null;

  const statusText =
    progress < 45
      ? 'Menyiapkan ruang koleksi...'
      : progress < 88
        ? 'Menyinkronkan arsip parfum...'
        : 'Selamat datang di Maceré';

  const isExiting = phase === 'exiting';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat Maceré"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FAF8F5] transition-transform duration-[720ms] ease-[cubic-bezier(0.77,0,0.175,1)] will-change-transform ${
        isExiting ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      {/* Center Editorial Composition */}
      <div
        className={`relative z-10 flex w-full max-w-xs flex-col items-center px-6 text-center transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isExiting ? '-translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <p className="animate-intro-sub text-[10px] font-semibold tracking-[0.32em] text-[#A84A14] uppercase">
          ARSIP PERFUMERI
        </p>

        <div className="mt-3 overflow-hidden py-1">
          <p className="animate-intro-wordmark font-serif text-5xl font-medium tracking-[-0.02em] text-[#1C1917] sm:text-6xl">
            Maceré
          </p>
        </div>

        {/* Razor-thin Progress Line + Percentage */}
        <div className="mt-7 w-full">
          <div className="h-[1.5px] w-full overflow-hidden rounded-full bg-[#E7E0D6]">
            <div
              className="h-full origin-left bg-[#A84A14] will-change-transform"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="text-[#5E564E] transition-opacity duration-200">{statusText}</span>
            <span className="font-serif text-sm font-medium tabular-nums text-[#1C1917]">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Whisper Caption */}
      <p
        className={`absolute bottom-8 text-[10px] tracking-[0.26em] text-[#5E564E] uppercase transition-opacity duration-300 ${
          isExiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        Eropa • Timur Tengah • Indonesia
      </p>
    </div>
  );
}
