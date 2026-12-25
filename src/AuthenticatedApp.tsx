import { Suspense, lazy, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { useCatalog } from './hooks/useCatalog';
import { useCollection } from './hooks/useCollection';
import { useWishlist } from './hooks/useWishlist';
import { useLayeringRecipes } from './hooks/useLayeringRecipes';
import { useListings } from './hooks/useListings';
import { Navbar } from './components/Navbar';
import { MacerationBanner } from './components/MacerationBanner';
import { CollectionPage } from './pages/CollectionPage';
import type { CatalogPerfume, UserPerfume } from './types/perfume';

const TrackerPage = lazy(() =>
  import('./pages/TrackerPage').then((m) => ({ default: m.TrackerPage })),
);
const PerfumeDetailPage = lazy(() =>
  import('./pages/PerfumeDetailPage').then((m) => ({ default: m.PerfumeDetailPage })),
);
const RecommendationsPage = lazy(() =>
  import('./pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage })),
);
const MarketPage = lazy(() =>
  import('./pages/MarketPage').then((m) => ({ default: m.MarketPage })),
);
const AddPerfumeModal = lazy(() =>
  import('./components/AddPerfumeModal').then((m) => ({ default: m.AddPerfumeModal })),
);
const SellPerfumeModal = lazy(() =>
  import('./components/SellPerfumeModal').then((m) => ({ default: m.SellPerfumeModal })),
);
const ProfileModal = lazy(() =>
  import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal })),
);

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-8 w-56 animate-pulse rounded bg-[#ECE5DB]" />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="h-44 animate-pulse rounded-xl border border-[#E5DDD2] bg-white" />
        <div className="h-44 animate-pulse rounded-xl border border-[#E5DDD2] bg-white" />
      </div>
    </div>
  );
}

export default function AuthenticatedApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDemoMode, logout } = useAuth();
  const { showToast } = useToast();
  const { catalog, addCatalogPerfume } = useCatalog();
  const { items, loading, error, addPerfume, updatePerfume, deletePerfume, seedSampleCollection } =
    useCollection();
  const { wishlist, toggleWishlist, removeFromWishlist } = useWishlist();
  const { recipes, addRecipe, deleteRecipe } = useLayeringRecipes();
  const {
    listings,
    loading: listingsLoading,
    error: listingsError,
    createListing,
    updateListingStatus,
    deleteListing,
  } = useListings();
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [preselectedPerfume, setPreselectedPerfume] = useState<CatalogPerfume | null>(null);
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [sellInitialPerfume, setSellInitialPerfume] = useState<UserPerfume | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  function openAddModal(perfume?: CatalogPerfume) {
    setPreselectedPerfume(perfume ?? null);
    setAddModalOpen(true);
  }

  function closeAddModal() {
    setAddModalOpen(false);
    setPreselectedPerfume(null);
  }

  function openSellModal(perfume?: UserPerfume) {
    setSellInitialPerfume(perfume ?? null);
    setSellModalOpen(true);
  }

  function closeSellModal() {
    setSellModalOpen(false);
    setSellInitialPerfume(null);
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] pb-16 text-[#1C1917] md:pb-0">
      <Navbar
        onOpenAddModal={() => openAddModal()}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        defaultDetailId={items[0]?.id}
      />

      {isDemoMode && (
        <div className="border-b border-[#E5DDD2] bg-[#FBF2E6]/85">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
            <p className="text-[#44403C]">
              <strong className="font-semibold text-[#A84A14]">Mode Demo</strong> — Anda sedang
              mencoba Maceré dengan 6 parfum contoh (tersimpan sementara di perangkat ini).
            </p>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/daftar');
              }}
              className="font-semibold text-[#1C1917] underline underline-offset-4 transition-colors hover:text-[#A84A14] cursor-pointer"
            >
              Buat Akun Gratis untuk Simpan ke Cloud →
            </button>
          </div>
        </div>
      )}

      <MacerationBanner
        items={items}
        onMarkReady={async (id) => {
          await updatePerfume(id, { status: 'siap_pakai' });
          showToast('Status botol diperbarui menjadi Siap Pakai.');
        }}
      />

      <div className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route
              path="/"
              element={
                <CollectionPage
                  items={items}
                  catalog={catalog}
                  wishlist={wishlist}
                  loading={loading}
                  error={error}
                  onOpenAddModal={() => openAddModal()}
                  onSelectCatalogPerfume={(p) => openAddModal(p)}
                  onToggleWishlist={async (p) => {
                    const existed = wishlist.some((w) => w.catalogId === p.id);
                    await toggleWishlist(p);
                    showToast(
                      existed
                        ? `${p.name} dihapus dari Wishlist.`
                        : `${p.name} disimpan ke Wishlist.`,
                      existed ? 'info' : 'success',
                    );
                  }}
                  onRemoveWishlist={async (id) => {
                    await removeFromWishlist(id);
                    showToast('Dihapus dari Wishlist.', 'info');
                  }}
                  onSeedSample={async () => {
                    await seedSampleCollection();
                    showToast('6 parfum contoh ditambahkan ke koleksi.');
                  }}
                />
              }
            />
            <Route
              path="/tracker"
              element={
                <TrackerPage
                  items={items}
                  loading={loading}
                  onOpenAddModal={() => openAddModal()}
                />
              }
            />
            <Route
              path="/detail"
              element={
                <PerfumeDetailPage
                  items={items}
                  loading={loading}
                  onUpdatePerfume={updatePerfume}
                  onDeletePerfume={async (id) => {
                    await deletePerfume(id);
                    showToast('Parfum dihapus dari koleksi.', 'info');
                  }}
                  onOpenAddModal={() => openAddModal()}
                  onSellPerfume={(p) => openSellModal(p)}
                />
              }
            />
            <Route
              path="/parfum/:id"
              element={
                <PerfumeDetailPage
                  items={items}
                  loading={loading}
                  onUpdatePerfume={updatePerfume}
                  onDeletePerfume={async (id) => {
                    await deletePerfume(id);
                    showToast('Parfum dihapus dari koleksi.', 'info');
                  }}
                  onOpenAddModal={() => openAddModal()}
                  onSellPerfume={(p) => openSellModal(p)}
                />
              }
            />
            <Route
              path="/rekomendasi"
              element={
                <RecommendationsPage
                  items={items}
                  catalog={catalog}
                  savedRecipes={recipes}
                  onAddRecipe={async (recipe) => {
                    const id = await addRecipe(recipe);
                    showToast('Resep layering disimpan.');
                    return id;
                  }}
                  onDeleteRecipe={async (id) => {
                    await deleteRecipe(id);
                    showToast('Resep layering dihapus.', 'info');
                  }}
                />
              }
            />
            <Route
              path="/bursa"
              element={
                <MarketPage
                  listings={listings}
                  loading={listingsLoading}
                  error={listingsError}
                  onOpenSellModal={() => openSellModal()}
                  onUpdateStatus={async (id, status) => {
                    await updateListingStatus(id, status);
                    showToast(
                      status === 'terjual'
                        ? 'Iklan ditandai sudah terjual.'
                        : 'Iklan dibuka kembali sebagai Tersedia.',
                    );
                  }}
                  onDeleteListing={async (id) => {
                    await deleteListing(id);
                    showToast('Iklan dihapus dari Bursa.', 'info');
                  }}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>

      <footer className="mt-16 border-t border-[#E7E0D6] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-[11.5px] text-[#5E564E] sm:flex-row sm:px-6 lg:px-8">
          <p className="font-serif text-sm font-medium text-[#1C1917]">
            Maceré <span className="font-sans text-[11px] font-normal text-[#5E564E]">— Arsip Koleksi &amp; Jurnal Maserasi</span>
          </p>
          <p>{catalog.length} Master Katalog • Eropa, Timur Tengah, Indonesia</p>
        </div>
      </footer>

      <Suspense fallback={null}>
        {addModalOpen && (
          <AddPerfumeModal
            open={addModalOpen}
            onClose={closeAddModal}
            catalog={catalog}
            initialPerfume={preselectedPerfume}
            onAddToCollection={async (perfume, initialLog) => {
              const id = await addPerfume(perfume, initialLog);
              showToast(`${perfume.brand} ${perfume.name} ditambahkan ke koleksi.`);
              return id;
            }}
            onAddToCatalog={addCatalogPerfume}
          />
        )}

        {sellModalOpen && (
          <SellPerfumeModal
            open={sellModalOpen}
            onClose={closeSellModal}
            collection={items}
            catalog={catalog}
            initialUserPerfume={sellInitialPerfume}
            onSubmit={async (input) => {
              const id = await createListing(input);
              showToast(`${input.brand} ${input.name} berhasil tayang di Bursa Parfum.`);
              return id;
            }}
          />
        )}

        {profileModalOpen && (
          <ProfileModal
            open={profileModalOpen}
            onClose={() => setProfileModalOpen(false)}
            items={items}
          />
        )}
      </Suspense>
    </div>
  );
}
