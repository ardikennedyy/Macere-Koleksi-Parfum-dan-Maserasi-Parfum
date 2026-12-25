import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { UserPerfume } from '../types/perfume';

interface ScentCalendarProps {
  items: UserPerfume[];
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export function ScentCalendar({ items }: ScentCalendarProps) {
  const today = useMemo(() => new Date(), []);
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const wearsByDate = useMemo(() => {
    const map = new Map<string, UserPerfume[]>();
    for (const item of items) {
      const dates = new Set<string>(item.wearHistory ?? []);
      if (item.lastWornDate) dates.add(item.lastWornDate);
      for (const d of dates) {
        const list = map.get(d) ?? [];
        list.push(item);
        map.set(d, list);
      }
    }
    return map;
  }, [items]);

  const monthStats = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    let totalDaysWorn = 0;
    let totalWears = 0;
    for (const [dateStr, wornList] of wearsByDate.entries()) {
      if (dateStr.startsWith(prefix)) {
        totalDaysWorn += 1;
        totalWears += wornList.length;
      }
    }
    return { totalDaysWorn, totalWears };
  }, [wearsByDate, year, month]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedPerfumes = wearsByDate.get(selectedDate) ?? [];

  function prevMonth() {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else {
      setMonth((m) => m + 1);
    }
  }

  return (
    <section
      aria-label="Kalender Pemakaian Parfum"
      className="mt-8 rounded-xl border border-[#E7E0D6] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EFEAE2] pb-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
            SCENT CALENDAR
          </p>
          <h2 className="mt-1 font-serif text-2xl font-medium text-[#1C1917]">
            Riwayat Pemakaian Bulanan
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs tabular-nums text-[#5E564E]">
            {monthStats.totalWears} kali pakai · {monthStats.totalDaysWorn} hari
          </span>
          <div className="inline-flex items-center rounded-md border border-[#E5DDD2] bg-[#FAF8F5]">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Bulan sebelumnya"
              className="p-1.5 text-[#5E564E] hover:text-[#1C1917] cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[116px] px-2 text-center text-xs font-medium text-[#1C1917]">
              {MONTH_NAMES[month]} {year}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Bulan berikutnya"
              className="p-1.5 text-[#5E564E] hover:text-[#1C1917] cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Compact Monthly Grid */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold tracking-[0.14em] text-[#7A7168] uppercase">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1">
                {w}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-9" />;
              const iso = toIsoDate(year, month, day);
              const worn = wearsByDate.get(iso);
              const isSelected = selectedDate === iso;
              const isToday = iso === todayIso;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`relative flex h-9 flex-col items-center justify-center rounded-md text-xs tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1C1917] font-medium text-[#FAF8F5]'
                      : isToday
                        ? 'border border-[#A84A14] bg-[#FBF2E6]/60 font-medium text-[#1C1917]'
                        : worn
                          ? 'bg-[#FAF8F5] font-medium text-[#1C1917] hover:bg-[#F2ECE3]'
                          : 'text-[#5E564E] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <span>{day}</span>
                  {worn && worn.length > 0 && (
                    <span
                      className={`mt-0.5 h-1 w-1 rounded-full ${
                        isSelected ? 'bg-[#FAF8F5]' : 'bg-[#A84A14]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Log */}
        <div className="flex flex-col justify-between rounded-lg border border-[#EFEAE2] bg-[#FAF8F5] p-4 lg:col-span-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#5E564E] uppercase">
              CATATAN TANGGAL {selectedDate}
            </p>
            {selectedPerfumes.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[#5E564E]">
                Belum ada catatan pemakaian pada tanggal ini. Buka halaman detail botol lalu klik{' '}
                <strong className="font-medium text-[#1C1917]">Pakai Hari Ini</strong> untuk
                merekam pemakaian Anda.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {selectedPerfumes.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/parfum/${p.id}`}
                      className="flex items-center gap-3 rounded-lg border border-[#E7E0D6] bg-white p-2.5 transition-colors hover:border-[#A84A14]"
                    >
                      <div className="flex h-11 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-white p-1">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[9.5px] font-semibold tracking-[0.14em] text-[#5E564E] uppercase">
                          {p.brand}
                        </p>
                        <p className="truncate font-serif text-base font-medium text-[#1C1917]">
                          {p.name}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="mt-4 border-t border-[#E7E0D6] pt-3 text-[11px] text-[#5E564E]">
            Titik terakota menandakan tanggal ketika Anda mencatat pemakaian parfum.
          </p>
        </div>
      </div>
    </section>
  );
}
