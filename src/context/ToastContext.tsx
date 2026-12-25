import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Check, Info, X } from 'lucide-react';

type ToastTone = 'success' | 'info';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-4 z-[60] flex max-w-sm flex-col gap-2 sm:right-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="animate-editorial pointer-events-auto flex items-center gap-3 rounded-lg border border-[#2C2724] bg-[#1C1917] px-4 py-3 text-xs text-[#FAF8F5] shadow-[0_16px_36px_-14px_rgba(28,25,23,0.45)]"
          >
            {toast.tone === 'success' ? (
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#A84A14] text-white">
                <Check className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            ) : (
              <Info className="h-3.5 w-3.5 shrink-0 text-[#D6CEC2]" aria-hidden="true" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-[#9A9086] transition-colors hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus digunakan di dalam ToastProvider');
  return ctx;
}
