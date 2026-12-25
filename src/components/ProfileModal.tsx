import { useEffect, useState, type FormEvent } from 'react';
import { Copy, Globe, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { loadCollectorPreferences, saveCollectorPreferences } from '../lib/preferences';
import {
  fetchPublicProfile,
  publishPublicProfile,
  unpublishPublicProfile,
} from '../lib/publicProfile';
import type { UserPerfume } from '../types/perfume';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  items: UserPerfume[];
}

export function ProfileModal({ open, onClose, items }: ProfileModalProps) {
  const { user, isDemoMode, updateDisplayName } = useAuth();
  const { showToast } = useToast();
  const [displayName, setDisplayName] = useState('');
  const [defaultCity, setDefaultCity] = useState('Jakarta');
  const [defaultWhatsapp, setDefaultWhatsapp] = useState('');
  const [bio, setBio] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !user) return;
    const prefs = loadCollectorPreferences(user.uid);
    setDisplayName(user.displayName || '');
    setDefaultCity(prefs.defaultCity);
    setDefaultWhatsapp(prefs.defaultWhatsapp);
    setError(null);

    let active = true;
    if (!isDemoMode) {
      void fetchPublicProfile(user.uid).then((pub) => {
        if (!active) return;
        if (pub) {
          setIsPublic(true);
          setBio(pub.bio || '');
        } else {
          setIsPublic(false);
        }
      });
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, user, isDemoMode, onClose]);

  if (!open || !user) return null;

  const publicUrl = `${window.location.origin}/kolektor/${user.uid}`;

  async function handleCopyProfileLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      showToast('Tautan profil koleksi publik disalin.');
    } catch {
      showToast('Gagal menyalin tautan.', 'info');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const cleanName = displayName.trim() || user.displayName || 'Kolektor Maceré';
      if (cleanName !== (user.displayName || '')) {
        await updateDisplayName(cleanName);
      }
      saveCollectorPreferences(user.uid, {
        defaultCity: defaultCity.trim() || 'Jakarta',
        defaultWhatsapp: defaultWhatsapp.trim(),
      });

      if (!isDemoMode) {
        if (isPublic) {
          await publishPublicProfile({
            uid: user.uid,
            displayName: cleanName,
            photoURL: user.photoURL,
            bio,
            city: defaultCity.trim(),
            items,
          });
        } else {
          await unpublishPublicProfile(user.uid);
        }
      }

      showToast(
        isPublic
          ? 'Profil disimpan & rak publik diperbarui.'
          : 'Profil & preferensi kolektor disimpan.',
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/55 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-editorial flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-[#E5DDD2] bg-[#FAF8F5]">
        <div className="flex items-start justify-between border-b border-[#E5DDD2] bg-white px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A84A14] uppercase">
              AKUN KOLEKTOR
            </p>
            <h2
              id="profile-modal-title"
              className="mt-1 font-serif text-2xl font-medium text-[#1C1917]"
            >
              Pengaturan Profil
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="rounded-full p-1.5 text-[#5E564E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <p role="alert" className="border-l-2 border-[#B42318] bg-red-50/70 px-3 py-2 text-xs text-[#B42318]">
              {error}
            </p>
          )}

          <div>
            <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
              Nama Tampilan
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Nama kolektor Anda"
              className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917]"
            />
          </div>

          {/* Public Collector Profile Toggle */}
          {!isDemoMode && (
            <div className="rounded-lg border border-[#E5DDD2] bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C1917]">
                    <Globe className="h-3.5 w-3.5 text-[#A84A14]" aria-hidden="true" />
                    <span>Rak Koleksi Publik</span>
                  </p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[#5E564E]">
                    Bagikan tautan rak parfum Anda ({items.length} botol) tanpa menampilkan email
                    atau nomor WhatsApp.
                  </p>
                </div>
                <input
                  type="checkbox"
                  aria-label="Aktifkan rak koleksi publik"
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#A84A14] cursor-pointer"
                />
              </div>

              {isPublic && (
                <div className="mt-4 space-y-3 border-t border-[#F0EAE0] pt-3.5">
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                      Bio Singkat (Opsional)
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Mis. Penggemar aroma woody, tea, dan oud Timur Tengah."
                      className="w-full rounded-[6px] border border-[#DFD7CC] bg-[#FAF8F5] px-3 py-1.5 text-xs text-[#1C1917] focus:border-[#1C1917] focus:bg-white"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={publicUrl}
                      aria-label="Tautan profil publik"
                      className="flex-1 truncate rounded-[6px] border border-[#EFEAE2] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] text-[#5E564E]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyProfileLink()}
                      className="inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-[#1C1917] px-2.5 py-1.5 text-[11px] font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-white cursor-pointer"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Salin</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-[#E7E0D6] pt-4">
            <p className="text-[10.5px] font-semibold tracking-[0.18em] text-[#A84A14] uppercase">
              Preferensi Bursa Parfum
            </p>
            <p className="mt-1 text-[12px] text-[#5E564E]">
              Otomatis terisi saat Anda menayangkan iklan jual parfum.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                  Kota Default
                </label>
                <input
                  type="text"
                  value={defaultCity}
                  onChange={(e) => setDefaultCity(e.target.value)}
                  placeholder="Jakarta Selatan, Bandung, Surabaya..."
                  className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[10.5px] font-semibold tracking-[0.16em] text-[#5E564E] uppercase">
                  Nomor WhatsApp Default
                </label>
                <input
                  type="tel"
                  value={defaultWhatsapp}
                  onChange={(e) => setDefaultWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  className="w-full rounded-[6px] border border-[#DFD7CC] bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1C1917]"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-[#E5DDD2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[4px] border border-[#D6CEC2] bg-white px-4 py-2 text-xs font-medium text-[#44403C] hover:border-[#1C1917] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="tactile-press rounded-[4px] bg-[#1C1917] px-5 py-2 text-[11.5px] font-medium tracking-[0.14em] text-[#FAF8F5] uppercase hover:bg-[#A84A14] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
