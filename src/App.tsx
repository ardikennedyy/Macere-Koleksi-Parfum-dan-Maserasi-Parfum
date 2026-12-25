import { Suspense, lazy } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { OpeningReveal } from './components/OpeningReveal';
import { FirebaseSetupScreen } from './components/FirebaseSetupScreen';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';

const AuthenticatedApp = lazy(() => import('./AuthenticatedApp'));
const PublicProfilePage = lazy(() =>
  import('./pages/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage })),
);

function BootLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5]">
      <span className="font-serif text-4xl font-medium tracking-[-0.02em] text-[#1C1917]">
        Maceré
      </span>
      <p className="mt-2.5 text-[10.5px] font-medium tracking-[0.24em] text-[#A84A14] uppercase">
        Menyiapkan ruang koleksi...
      </p>
    </div>
  );
}

export default function App() {
  const { user, loading, isFirebaseReady, isDemoMode } = useAuth();
  const location = useLocation();

  // Public collector shelves are accessible without login
  if (location.pathname.startsWith('/kolektor/')) {
    return (
      <Suspense fallback={<BootLoader />}>
        <Routes>
          <Route path="/kolektor/:uid" element={<PublicProfilePage />} />
        </Routes>
      </Suspense>
    );
  }

  if (loading) {
    return (
      <>
        <OpeningReveal />
        <BootLoader />
      </>
    );
  }

  if (!isFirebaseReady && !isDemoMode) {
    return (
      <>
        <OpeningReveal />
        <FirebaseSetupScreen />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <OpeningReveal />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/masuk" element={<LoginPage initialMode="login" />} />
          <Route path="/daftar" element={<LoginPage initialMode="register" />} />
          <Route path="*" element={<LandingPage />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      <OpeningReveal />
      <Suspense fallback={<BootLoader />}>
        <AuthenticatedApp />
      </Suspense>
    </>
  );
}
