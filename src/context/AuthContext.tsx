import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isDemo?: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isDemoMode: boolean;
  isFirebaseReady: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  enterDemoMode: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_STORAGE_KEY = 'macere_demo_mode_active';

function toAppUser(fbUser: User): AppUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
    isDemo: false,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      const savedDemo = localStorage.getItem(DEMO_STORAGE_KEY) === 'true';
      if (savedDemo) {
        setIsDemoMode(true);
        setUser({
          uid: 'demo-user',
          email: 'kolektor@macere.local',
          displayName: 'Kolektor Maceré',
          photoURL: null,
          isDemo: true,
        });
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        localStorage.removeItem(DEMO_STORAGE_KEY);
        setUser(toAppUser(fbUser));
        setIsDemoMode(false);
      } else if (localStorage.getItem(DEMO_STORAGE_KEY) === 'true') {
        setIsDemoMode(true);
        setUser({
          uid: 'demo-user',
          email: 'kolektor@macere.local',
          displayName: 'Tamu Kolektor',
          photoURL: null,
          isDemo: true,
        });
      } else {
        setUser(null);
        setIsDemoMode(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  async function loginWithEmail(email: string, password: string) {
    if (!auth) throw new Error('Firebase belum dikonfigurasi.');
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function registerWithEmail(name: string, email: string, password: string) {
    if (!auth) throw new Error('Firebase belum dikonfigurasi.');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
      setUser(toAppUser({ ...cred.user, displayName: name.trim() } as User));
    }
  }

  async function resetPassword(email: string) {
    if (!auth) throw new Error('Firebase belum dikonfigurasi.');
    await sendPasswordResetEmail(auth, email.trim());
  }

  async function updateDisplayName(name: string) {
    const clean = name.trim();
    if (!clean) throw new Error('Nama tampilan tidak boleh kosong.');
    if (isDemoMode) {
      setUser((prev) => (prev ? { ...prev, displayName: clean } : prev));
      return;
    }
    if (!auth?.currentUser) throw new Error('Pengguna belum masuk.');
    await updateProfile(auth.currentUser, { displayName: clean });
    setUser((prev) => (prev ? { ...prev, displayName: clean } : prev));
  }

  async function loginWithGoogle() {
    if (!auth || !googleProvider) throw new Error('Firebase belum dikonfigurasi.');
    await signInWithPopup(auth, googleProvider);
  }

  function enterDemoMode() {
    localStorage.setItem(DEMO_STORAGE_KEY, 'true');
    // Seed 6 curated sample perfumes if demo collection is empty so visitors see a rich workspace immediately
    try {
      const existing = localStorage.getItem('macere_demo_collection_v1');
      if (!existing || JSON.parse(existing).length === 0) {
        void import('../data/sampleCollection').then(({ buildSampleCollection }) => {
          const seeded = buildSampleCollection();
          const created: Array<Record<string, unknown>> = [];
          seeded.forEach((entry, idx) => {
            const id = `demo-seed-${idx + 1}`;
            created.push({ id, ...entry.perfume });
            const logsWithIds = entry.logs.map((l, lIdx) => ({
              ...l,
              id: `demo-log-${idx + 1}-${lIdx + 1}`,
            }));
            localStorage.setItem(`macere_demo_logs_${id}`, JSON.stringify(logsWithIds));
          });
          localStorage.setItem('macere_demo_collection_v1', JSON.stringify(created));
          window.dispatchEvent(new Event('macere-demo-collection-updated'));
        });
      }
    } catch {
      // Ignore storage errors
    }

    setIsDemoMode(true);
    setUser({
      uid: 'demo-user',
      email: 'kolektor@macere.local',
      displayName: 'Tamu Kolektor',
      photoURL: null,
      isDemo: true,
    });
  }

  async function logout() {
    if (isDemoMode) {
      localStorage.removeItem(DEMO_STORAGE_KEY);
      setIsDemoMode(false);
      setUser(null);
      return;
    }
    if (auth) {
      await signOut(auth);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        isFirebaseReady: isFirebaseConfigured,
        loginWithEmail,
        registerWithEmail,
        resetPassword,
        updateDisplayName,
        loginWithGoogle,
        enterDemoMode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
