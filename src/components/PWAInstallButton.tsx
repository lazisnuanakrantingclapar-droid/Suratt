import React, {useState} from 'react';
import {Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, isAndroid, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#CBD4CE] bg-white px-4 py-2.5 text-sm font-medium text-[#111815] transition-colors hover:bg-[#F1F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
        <span>{isInstallable ? 'Pasang di HP (PWA)' : 'Cara Pasang di HP'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111815]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E2E7E3] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-semibold text-[#111815]"
                >
                  Pasang Aplikasi ke Layar Utama
                </h3>
                <p className="mt-1 text-sm text-[#4B5B54]">
                  {isIOS
                    ? 'Panduan Safari di iPhone atau iPad'
                    : isAndroid
                      ? 'Panduan Chrome di ponsel Android'
                      : 'Gunakan browser ponsel untuk pemasangan instan'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5B54] hover:bg-[#F1F4F2] hover:text-[#111815] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm leading-relaxed text-[#2F3B36]">
              {isIOS ? (
                <>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-medium text-[#065F46] pt-0.5 tabular-nums">
                      01
                    </span>
                    <span>
                      Buka tautan ini di <strong>Safari</strong>, lalu ketuk ikon{' '}
                      <strong>Bagikan (Share)</strong> di bilah bawah.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-medium text-[#065F46] pt-0.5 tabular-nums">
                      02
                    </span>
                    <span>
                      Gulir ke bawah dan pilih <strong>Tambahkan ke Layar Utama</strong>.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-medium text-[#065F46] pt-0.5 tabular-nums">
                      03
                    </span>
                    <span>
                      Ketuk <strong>Tambah</strong>. Ikon SIP Clapar akan muncul seperti aplikasi biasa.
                    </span>
                  </li>
                </>
              ) : (
                <>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-medium text-[#065F46] pt-0.5 tabular-nums">
                      01
                    </span>
                    <span>
                      Buka halaman ini melalui <strong>Google Chrome</strong> di HP Android.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-medium text-[#065F46] pt-0.5 tabular-nums">
                      02
                    </span>
                    <span>
                      Ketuk ikon menu <strong>tiga titik (⋮)</strong> di pojok kanan atas Chrome.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-xs font-medium text-[#065F46] pt-0.5 tabular-nums">
                      03
                    </span>
                    <span>
                      Pilih <strong>Tambahkan ke layar utama</strong> atau{' '}
                      <strong>Instal aplikasi</strong>.
                    </span>
                  </li>
                </>
              )}
            </ol>

            <p className="mt-5 border-t border-[#E8ECE9] pt-4 text-xs leading-relaxed text-[#5C6B64]">
              Untuk file instalasi <strong>.apk</strong> mandiri yang bisa dibagikan ke banyak
              pengurus lewat WhatsApp, gunakan tombol <strong>Unduh Paket APK (.zip)</strong>.
            </p>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-lg bg-[#065F46] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#044A36] cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
