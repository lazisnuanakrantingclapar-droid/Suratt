import React from 'react';
import {Download, Loader2} from 'lucide-react';

interface HeaderProps {
  onDownloadZip: () => void;
  isGenerating: boolean;
}

export const Header: React.FC<HeaderProps> = ({onDownloadZip, isGenerating}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E7E3] bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#beranda"
          className="font-display text-lg font-bold tracking-tight text-[#111815] whitespace-nowrap shrink-0"
        >
          SIP Clapar
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B5B54]">
          <a
            href="#ikon"
            className="hover:text-[#111815] transition-colors whitespace-nowrap shrink-0"
          >
            Ikon
          </a>
          <a
            href="#konfigurasi"
            className="hover:text-[#111815] transition-colors whitespace-nowrap shrink-0"
          >
            Konfigurasi
          </a>
          <a
            href="#pratinjau"
            className="hover:text-[#111815] transition-colors whitespace-nowrap shrink-0"
          >
            Pratinjau
          </a>
          <a
            href="#panduan-apk"
            className="hover:text-[#111815] transition-colors whitespace-nowrap shrink-0"
          >
            Cara Jadi APK
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isGenerating}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#065F46] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#044A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isGenerating ? 'Menyiapkan...' : 'Unduh Paket APK'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
