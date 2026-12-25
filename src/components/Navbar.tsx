import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, Hourglass, LayoutGrid, LogOut, Plus, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onOpenAddModal: () => void;
  onOpenProfileModal: () => void;
  defaultDetailId?: string;
}

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'M').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Navbar({ onOpenAddModal, onOpenProfileModal, defaultDetailId }: NavbarProps) {
  const location = useLocation();
  const { user, isDemoMode, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 12);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [menuOpen]);

  const detailPath = defaultDetailId ? `/parfum/${defaultDetailId}` : '/detail';

  const navItems = [
    { label: 'Koleksi', to: '/', match: (p: string) => p === '/' },
    { label: 'Tracker Maserasi', to: '/tracker', match: (p: string) => p.startsWith('/tracker') },
    {
      label: 'Detail Parfum',
      to: detailPath,
      match: (p: string) => p.startsWith('/parfum') || p.startsWith('/detail'),
    },
    {
      label: 'Rekomendasi & Layering',
      to: '/rekomendasi',
      match: (p: string) => p.startsWith('/rekomendasi'),
    },
    {
      label: 'Bursa Parfum',
      to: '/bursa',
      match: (p: string) => p.startsWith('/bursa'),
    },
  ];

  const isTrackerPage = location.pathname.startsWith('/tracker');

  return (
    <>
      <header
        className={`sticky top-0 z-30 border-b bg-[#FAF8F5]/95 backdrop-blur-md transition-shadow duration-300 ${
          scrolled
            ? 'border-[#DFD7CC] shadow-[0_8px_24px_-18px_rgba(28,25,23,0.22)]'
            : 'border-[#E7E0D6]'
        }`}
      >
      {/* Desktop & Tablet Editorial Bar */}
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Wordmark */}
        <div className="flex shrink-0 items-center">
          <Link
            to="/"
            className="group inline-flex items-baseline gap-2.5 focus:outline-none"
          >
            <span className="font-serif text-[25px] font-semibold leading-none tracking-[-0.02em] text-[#1E1B18] transition-colors group-hover:text-[#A84A14]">
              Maceré
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.22em] text-[#9A9086] uppercase xl:inline">
              Archive
            </span>
          </Link>
        </div>

        {/* Center: Editorial Navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden h-full items-center gap-5 md:flex lg:gap-7"
        >
          {navItems.map((item) => {
            const active = item.match(location.pathname);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`relative flex h-full shrink-0 items-center whitespace-nowrap text-[12.5px] tracking-[0.015em] transition-colors ${
                  active
                    ? 'font-medium text-[#1E1B18]'
                    : 'font-normal text-[#7A7168] hover:text-[#1E1B18]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] transition-opacity duration-200 ${
                    active ? 'bg-[#A84A14] opacity-100' : 'bg-[#1E1B18]/20 opacity-0'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Sleek Architectural CTA & Collector Account Menu */}
        <div className="flex shrink-0 items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onOpenAddModal}
            className={`tactile-press group hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[4px] px-3 py-1.5 text-[10.5px] font-medium tracking-[0.11em] text-[#FAF8F5] uppercase cursor-pointer md:inline-flex ${
              isTrackerPage
                ? 'bg-[#1C1917] hover:bg-[#A84A14]'
                : 'bg-[#1C1917] hover:bg-[#A84A14]'
            }`}
          >
            <Plus
              className="h-3 w-3 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90"
              aria-hidden="true"
            />
            <span>Tambah Parfum</span>
          </button>

          {user && (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Menu akun"
                aria-expanded={menuOpen}
                className={`tactile-press flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border bg-[#F4EFE7] text-[11px] font-semibold tracking-wider text-[#3B3530] transition-all cursor-pointer ${
                  menuOpen
                    ? 'border-[#A84A14] ring-2 ring-[#A84A14]/20'
                    : 'border-[#DDD5C9] hover:border-[#A84A14]'
                }`}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Akun'}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span>{getInitials(user.displayName, user.email)}</span>
                )}
              </button>

              {menuOpen && (
                <div className="animate-editorial absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-[#E5DDD2] bg-white shadow-[0_20px_50px_-18px_rgba(28,25,23,0.28)]">
                  {/* Collector Profile Header */}
                  <div className="border-b border-[#EFEAE2] bg-[#FAF8F5] px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DFD7CC] bg-white text-xs font-semibold text-[#3B3530]">
                        {user.photoURL ? (
                          <img
                            src={user.photoURL}
                            alt={user.displayName || 'Akun'}
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span>{getInitials(user.displayName, user.email)}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-[17px] font-medium leading-tight text-[#1C1917]">
                          {user.displayName || 'Kolektor Maceré'}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#5E564E]">
                          {isDemoMode ? 'Mode Pratinjau Lokal' : user.email}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 flex items-center gap-1.5 text-[10.5px] tracking-[0.04em] text-[#5E564E]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isDemoMode ? 'bg-[#A84A14]' : 'bg-[#1B6B42]'
                        }`}
                      />
                      <span>{isDemoMode ? 'Penyimpanan Lokal' : 'Tersinkron Real-Time'}</span>
                    </p>
                  </div>

                  {/* Quick Links & Logout */}
                  <div className="p-2">
                    <Link
                      to="/"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#44403C] transition-colors hover:bg-[#FAF8F5] hover:text-[#1C1917]"
                    >
                      <span>Ruang Koleksi Saya</span>
                      <span className="text-[11px] text-[#9A9086]">→</span>
                    </Link>
                    <Link
                      to="/tracker"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#44403C] transition-colors hover:bg-[#FAF8F5] hover:text-[#1C1917]"
                    >
                      <span>Tracker Maserasi</span>
                      <span className="text-[11px] text-[#9A9086]">→</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenProfileModal();
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#44403C] transition-colors hover:bg-[#FAF8F5] hover:text-[#1C1917] cursor-pointer"
                    >
                      <span>Pengaturan Profil</span>
                      <span className="text-[11px] text-[#9A9086]">→</span>
                    </button>

                    <div className="my-1.5 border-t border-[#F2ECE3]" />

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#8C3B0E] transition-colors hover:bg-[#FBF2E6] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Keluar dari Akun</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Whisper-thin reading scroll progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] overflow-hidden"
      >
        <div
          className="h-full origin-left bg-[#A84A14]/75 transition-transform duration-100 ease-out will-change-transform"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>

    {/* Native-Feel Fixed Mobile Bottom Navigation Bar */}
    <nav
      aria-label="Navigasi mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E5DDD2] bg-[#FAF8F5]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
        <Link
          to="/"
          className={`relative flex h-full flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em] transition-colors ${
            location.pathname === '/'
              ? 'font-semibold text-[#A84A14]'
              : 'text-[#5E564E]'
          }`}
        >
          {location.pathname === '/' && (
            <span className="absolute top-0 h-[2px] w-7 bg-[#A84A14]" />
          )}
          <LayoutGrid className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Koleksi</span>
        </Link>

        <Link
          to="/tracker"
          className={`relative flex h-full flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em] transition-colors ${
            location.pathname.startsWith('/tracker')
              ? 'font-semibold text-[#A84A14]'
              : 'text-[#5E564E]'
          }`}
        >
          {location.pathname.startsWith('/tracker') && (
            <span className="absolute top-0 h-[2px] w-7 bg-[#A84A14]" />
          )}
          <Hourglass className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Tracker</span>
        </Link>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onOpenAddModal}
            aria-label="Tambah Parfum"
            className="tactile-press flex h-11 w-11 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF8F5] shadow-[0_8px_20px_-8px_rgba(28,25,23,0.55)] transition-colors hover:bg-[#A84A14] cursor-pointer"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <Link
          to="/rekomendasi"
          className={`relative flex h-full flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em] transition-colors ${
            location.pathname.startsWith('/rekomendasi')
              ? 'font-semibold text-[#A84A14]'
              : 'text-[#5E564E]'
          }`}
        >
          {location.pathname.startsWith('/rekomendasi') && (
            <span className="absolute top-0 h-[2px] w-7 bg-[#A84A14]" />
          )}
          <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Studio</span>
        </Link>

        <Link
          to="/bursa"
          className={`relative flex h-full flex-col items-center justify-center gap-1 text-[10px] tracking-[0.04em] transition-colors ${
            location.pathname.startsWith('/bursa')
              ? 'font-semibold text-[#A84A14]'
              : 'text-[#5E564E]'
          }`}
        >
          {location.pathname.startsWith('/bursa') && (
            <span className="absolute top-0 h-[2px] w-7 bg-[#A84A14]" />
          )}
          <Store className="h-[18px] w-[18px]" aria-hidden="true" />
          <span>Bursa</span>
        </Link>
      </div>
    </nav>
    </>
  );
}
