import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Maceré runtime error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4">
          <div className="max-w-md rounded-2xl border border-[#E5DDD2] bg-white p-8 text-center">
            <p className="text-[10.5px] font-semibold tracking-[0.22em] text-[#A84A14] uppercase">
              TERJADI GANGGUAN
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#1C1917]">
              Halaman perlu dimuat ulang
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#5E564E]">
              Maaf, terjadi kesalahan tampilan tak terduga. Data koleksi Anda di Firebase tetap aman.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-[#A84A14] cursor-pointer"
            >
              Muat Ulang Maceré
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
