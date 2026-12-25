import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, PenLine } from 'lucide-react';
import {
  computeMacerationProgress,
  estimateReadyDateIso,
  formatIndonesianDate,
  getMacerationPhaseTip,
  sortByNearestCompletion,
} from '../lib/maceration';
import { useMacerationLogs } from '../hooks/useMacerationLogs';
import { useToast } from '../context/ToastContext';
import { AddLogModal } from '../components/AddLogModal';
import { Reveal } from '../components/Reveal';
import type { UserPerfume } from '../types/perfume';

interface TrackerPageProps {
  items: UserPerfume[];
  loading: boolean;
  onOpenAddModal: () => void;
}

type TrackerTab = 'semua' | 'maserasi' | 'siap';

export function TrackerPage({ items, loading, onOpenAddModal }: TrackerPageProps) {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<TrackerTab>('semua');
  const [quickLogPerfume, setQuickLogPerfume] = useState<UserPerfume | null>(null);
  const { addLog } = useMacerationLogs(quickLogPerfume?.id);

  const sorted = useMemo(() => sortByNearestCompletion(items), [items]);

  const counts = useMemo(() => {
    let macerating = 0;
    let ready = 0;
    for (const item of items) {
      const prog = computeMacerationProgress(
        item.macerationStartDate,
        item.macerationTargetDays,
        item.status,
      );
      if (prog.isReady) ready += 1;
      else macerating += 1;
    }
    return { total: items.length, macerating, ready };
  }, [items]);

  const filtered = useMemo(() => {
    return sorted.filter((item) => {
      const prog = computeMacerationProgress(
        item.macerationStartDate,
        item.macerationTargetDays,
        item.status,
      );
      if (activeTab === 'maserasi') return !prog.isReady;
      if (activeTab === 'siap') return prog.isReady;
      return true;
    });
  }, [sorted, activeTab]);

  return (
    <main className="animate-editorial mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Editorial Masthead */}
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[10.5px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
            JURNAL PEMATANGAN
          </p>
          <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-[-0.015em] text-[#1E1B18] sm:text-[40px] sm:leading-[1.12]">
            Tracker Maserasi
          </h1>
          <p className="mt-2 text-[13.5px] text-[#6E665E]">
            Pantau evolusi dan fase pematangan aroma setiap botol di ruang simpan Anda.
          </p>
        </div>

        {/* Flat Architectural Counter */}
        <div className="grid w-full grid-cols-2 divide-x divide-[#EFEAE2] rounded-xl border border-[#E5DDD2] bg-white p-1.5 sm:inline-grid sm:w-auto lg:self-end">
          <button
            type="button"
            onClick={() => setActiveTab('maserasi')}
            className={`rounded-xl px-4 py-2 text-left transition-colors cursor-pointer ${
              activeTab === 'maserasi' ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/70'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#7A7168] uppercase">
                Dimaserasi
              </span>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1 font-serif text-2xl font-medium leading-none tabular-nums text-[#1E1B18]">
              <span>{counts.macerating}</span>
              <span className="font-sans text-[11px] font-normal text-[#9A9086]">botol</span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('siap')}
            className={`rounded-xl px-4 py-2 text-left transition-colors cursor-pointer ${
              activeTab === 'siap' ? 'bg-[#FAF8F5]' : 'hover:bg-[#FAF8F5]/70'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1F7A4C]" />
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#7A7168] uppercase">
                Siap Pakai
              </span>
            </div>
            <p className="mt-1.5 flex items-baseline gap-1 font-serif text-2xl font-medium leading-none tabular-nums text-[#1E1B18]">
              <span>{counts.ready}</span>
              <span className="font-sans text-[11px] font-normal text-[#9A9086]">botol</span>
            </p>
          </button>
        </div>
      </div>

      {/* Architectural Hairline Tab Bar */}
      <div className="mt-8 flex flex-col justify-between gap-3 border-y border-[#E7E0D6] sm:flex-row sm:items-center">
        <div className="flex items-center gap-7 overflow-x-auto">
          {[
            { key: 'semua' as const, label: 'Semua', count: counts.total },
            { key: 'maserasi' as const, label: 'Sedang Dimaserasi', count: counts.macerating },
            { key: 'siap' as const, label: 'Siap Pakai', count: counts.ready },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex shrink-0 items-center gap-1.5 py-3.5 text-[13px] tracking-[0.01em] transition-colors cursor-pointer ${
                  active
                    ? 'font-medium text-[#1E1B18]'
                    : 'font-normal text-[#7A7168] hover:text-[#1E1B18]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[11px] tabular-nums text-[#9A9086]">({tab.count})</span>
                <span
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] transition-opacity ${
                    active ? 'bg-[#A84A14] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <p className="pb-3 text-[12px] text-[#8E857B] sm:pb-0">
          Diurutkan dari sisa waktu terdekat
        </p>
      </div>

      {/* Tracker List */}
      {loading ? (
        <div className="mt-7 space-y-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-44 animate-pulse rounded-2xl border border-[#E7E0D6] bg-white p-6"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <section className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-[#E7E0D6] bg-white p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              BELUM ADA CATATAN
            </p>
            <h2 className="mt-2 font-serif text-2xl font-medium text-[#1E1B18]">
              Tidak ada botol pada kategori ini.
            </h2>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#6E665E]">
              Tambahkan parfum baru dengan status maserasi untuk memantau hitung mundur hari
              pematangan dan perkembangan aromanya.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#1E1B18] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#A84A14] sm:self-center cursor-pointer"
          >
            <span>Tambah Parfum</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      ) : (
        <div className="mt-7 space-y-4">
          {filtered.map((item, idx) => {
            const prog = computeMacerationProgress(
              item.macerationStartDate,
              item.macerationTargetDays,
              item.status,
            );
            const displayDay =
              prog.targetDays > 0 ? Math.min(prog.elapsedDays, prog.targetDays) : prog.elapsedDays;
            const readyDateIso =
              prog.targetDays > 0
                ? estimateReadyDateIso(item.macerationStartDate, prog.targetDays)
                : null;
            const phaseGuide = getMacerationPhaseTip(prog.elapsedDays, prog.isReady);

            return (
              <Reveal key={item.id} delayMs={(idx % 6) * 60}>
                <Link
                  to={`/parfum/${item.id}`}
                  className="tactile-press group block rounded-xl border border-[#E5DDD2] bg-white p-5 transition-colors hover:border-[#1C1917]/35 sm:p-6"
                >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch">
                  {/* Framed Real Bottle */}
                  <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EFEAE2] bg-white p-3 sm:h-36 sm:w-32">
                    <div className="flex h-28 w-24 items-center justify-center overflow-hidden rounded-sm">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/images/bottles/amber-warm.jpg';
                        }}
                      />
                    </div>
                  </div>

                  {/* Editorial Content */}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[10.5px] font-semibold tracking-[0.16em] text-[#8E857B] uppercase">
                              {item.brand}
                            </p>
                            <span className="text-[#D6CEC2]">•</span>
                            <span className="text-[11px] text-[#8E857B]">{item.region}</span>
                          </div>
                          <h2 className="mt-1 flex items-center gap-1.5 font-serif text-2xl font-medium text-[#1E1B18] transition-colors group-hover:text-[#A84A14]">
                            <span className="truncate">{item.name}</span>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#B4AAA0] opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A84A14] group-hover:opacity-100" />
                          </h2>
                        </div>

                        {/* Quiet Typographic Status Readout */}
                        <div className="flex items-center gap-2">
                          {prog.isReady ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B6B42]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#1B6B42]" />
                              Siap Pakai
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-[#A84A14]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#A84A14]" />
                              {prog.remainingDays} hari lagi
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Razor-Thin Editorial Progress Track */}
                      <div className="mt-4">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="font-medium tabular-nums text-[#3B3530]">
                            Progres Maserasi{' '}
                            <span className="font-serif text-sm text-[#A84A14]">
                              {prog.percentage}%
                            </span>
                          </span>
                          <span className="tabular-nums text-[#7A7168]">
                            {prog.targetDays > 0
                              ? `Hari ke-${displayDay} dari ${prog.targetDays}`
                              : `Usia ${prog.elapsedDays} hari`}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#F0EAE0]">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              prog.isReady ? 'bg-[#1F7A4C]' : 'bg-[#A84A14]'
                            }`}
                            style={{ width: `${prog.percentage}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Bottom Meta + Phase Guide + Quick Log */}
                    <div className="mt-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11.5px] text-[#7A7168]">
                          <span>
                            Mulai:{' '}
                            <strong className="font-medium text-[#3B3530]">
                              {formatIndonesianDate(item.macerationStartDate, 'short')}
                            </strong>
                          </span>
                          <span>
                            Target:{' '}
                            <strong className="font-medium text-[#3B3530]">
                              {prog.targetDays > 0 ? `${prog.targetDays} hari` : 'Siap pakai'}
                            </strong>
                          </span>
                          {!prog.isReady && readyDateIso && (
                            <span>
                              Estimasi Siap:{' '}
                              <strong className="font-medium text-[#A84A14]">
                                {formatIndonesianDate(readyDateIso, 'short')}
                              </strong>
                            </span>
                          )}
                          {item.batchCode && (
                            <span>
                              Batch:{' '}
                              <strong className="font-medium text-[#3B3530]">
                                {item.batchCode}
                              </strong>
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setQuickLogPerfume(item);
                          }}
                          className="tactile-press inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-[#DFD7CC] bg-[#FAF8F5] px-3 py-1.5 text-[11px] font-medium text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-white cursor-pointer"
                        >
                          <PenLine className="h-3 w-3 text-[#A84A14]" aria-hidden="true" />
                          <span>Catat Log</span>
                        </button>
                      </div>

                      {!prog.isReady && (
                        <p className="rounded-lg border border-[#F0EAE0] bg-[#FAF8F5] px-3 py-2 text-[11.5px] leading-relaxed text-[#5E564E]">
                          <strong className="font-semibold text-[#1C1917]">{phaseGuide.phase}:</strong>{' '}
                          {phaseGuide.tip}
                        </p>
                      )}

                      <div className="border-l-2 border-[#A84A14]/45 pl-3 text-[12.5px] leading-relaxed text-[#575049]">
                        <span className="text-[10.5px] font-semibold tracking-[0.12em] text-[#8E857B] uppercase">
                          Catatan terbaru —{' '}
                        </span>
                        <span>
                          {item.latestLogNote ||
                            item.personalReview ||
                            'Belum ada log maserasi. Klik Catat Log untuk merekam perkembangan aroma.'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
              </Reveal>
            );
          })}
        </div>
      )}

      {quickLogPerfume && (
        <AddLogModal
          open={Boolean(quickLogPerfume)}
          onClose={() => setQuickLogPerfume(null)}
          defaultDayNumber={Math.max(
            1,
            computeMacerationProgress(
              quickLogPerfume.macerationStartDate,
              quickLogPerfume.macerationTargetDays,
              quickLogPerfume.status,
            ).elapsedDays,
          )}
          perfumeName={`${quickLogPerfume.brand} — ${quickLogPerfume.name}`}
          onSubmit={async (entry) => {
            await addLog(entry);
            showToast(`Log maserasi ${quickLogPerfume.name} disimpan.`);
          }}
        />
      )}
    </main>
  );
}
