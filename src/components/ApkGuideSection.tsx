import React, {useState} from 'react';
import {Check, Copy, ExternalLink, FolderCode} from 'lucide-react';
import {AndroidAppConfig} from '../types';

interface ApkGuideSectionProps {
  config: AndroidAppConfig;
}

export const ApkGuideSection: React.FC<ApkGuideSectionProps> = ({config}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const repoSlug =
    (config.shortName || 'sip-clapar')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'sip-clapar';

  const cleanUrl = config.targetUrl.trim().startsWith('http')
    ? config.targetUrl.trim()
    : `https://${config.targetUrl.trim()}`;

  return (
    <section
      id="panduan-apk"
      className="scroll-mt-24 border-t border-[#E2E7E3] bg-white py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#111815] sm:text-3xl [text-wrap:balance]">
            Cara mengubah paket menjadi file .APK siap pasang
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4B5B54]">
            Kompilasi biner <span className="font-mono text-[13px]">.apk</span> membutuhkan Android
            SDK dan Gradle sehingga tidak dapat dijalankan langsung di browser. Karena itu, paket
            ZIP yang Anda unduh sudah menyertakan proyek Android Kotlin lengkap beserta alur
            build otomatis GitHub Actions agar Anda tetap bisa memperoleh file{' '}
            <span className="font-mono text-[13px]">app-debug.apk</span> tanpa menginstal Android
            Studio.
          </p>
        </div>

        {/* Three Editorial Steps */}
        <div className="mt-12 grid gap-10 border-t border-[#E8ECE9] pt-10 md:grid-cols-3 md:gap-8">
          <article className="flex flex-col">
            <h3 className="font-display text-base font-semibold text-[#111815]">
              01. Otomatis lewat GitHub Actions
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B5B54]">
              Cara termudah tanpa instal aplikasi di laptop. File workflow{' '}
              <span className="font-mono text-xs text-[#111815]">build-apk.yml</span> sudah siap
              di dalam ZIP.
            </p>
            <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[#2F3B36]">
              <li>1. Ekstrak ZIP lalu upload seluruh isinya ke repository GitHub baru.</li>
              <li>2. Buka tab Actions, lalu jalankan workflow Build Android APK.</li>
              <li>3. Unduh hasil APK di bagian Artifacts setelah sekitar 2–4 menit.</li>
            </ol>
            <div className="mt-auto pt-5">
              <button
                type="button"
                onClick={() => handleCopy('repo', `${repoSlug}-android`)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#CBD4CE] px-3 py-1.5 text-xs font-medium text-[#111815] transition-colors hover:bg-[#F3F5F3] cursor-pointer"
              >
                {copiedKey === 'repo' ? (
                  <Check className="h-3.5 w-3.5 text-[#065F46]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#5C6B64]" />
                )}
                <span>{copiedKey === 'repo' ? 'Tersalin' : `Salin nama: ${repoSlug}-android`}</span>
              </button>
            </div>
          </article>

          <article className="flex flex-col">
            <h3 className="font-display text-base font-semibold text-[#111815]">
              02. Konversi cepat di browser
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B5B54]">
              Jika ingin membuat paket APK atau AAB lewat layanan pihak ketiga, gunakan tautan SIP
              dan file ikon 512×512 PNG yang sudah tersedia di studio ini.
            </p>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#2F3B36]">
              <li>• Pastikan URL memakai protokol HTTPS berakhiran garis miring (/).</li>
              <li>• Unggah ikon maskable 512px agar tidak terpotong di HP Android baru.</li>
              <li>• Cocok untuk pembagian cepat ke pengurus ranting.</li>
            </ul>
            <div className="mt-auto pt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopy('url', cleanUrl)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#CBD4CE] px-3 py-1.5 text-xs font-medium text-[#111815] transition-colors hover:bg-[#F3F5F3] cursor-pointer"
              >
                {copiedKey === 'url' ? (
                  <Check className="h-3.5 w-3.5 text-[#065F46]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#5C6B64]" />
                )}
                <span>{copiedKey === 'url' ? 'URL tersalin' : 'Salin URL SIP'}</span>
              </button>
              <a
                href="https://www.pwabuilder.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD4CE] px-3 py-1.5 text-xs font-medium text-[#065F46] transition-colors hover:bg-[#065F46]/6"
              >
                <span>PWABuilder</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>

          <article className="flex flex-col">
            <h3 className="font-display text-base font-semibold text-[#111815]">
              03. Build lewat Android Studio
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B5B54]">
              Untuk pengelolaan jangka panjang atau pembuatan file release bertanda tangan ke
              Google Play Store.
            </p>
            <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[#2F3B36]">
              <li>1. Ekstrak ZIP lalu pilih menu Open di Android Studio.</li>
              <li>2. Tunggu hingga proses Gradle Sync selesai otomatis.</li>
              <li>3. Pilih Build → Build APK(s) untuk menghasilkan file APK siap instal.</li>
            </ol>
            <div className="mt-auto pt-5">
              <div className="font-mono text-xs text-[#5C6B64]">
                Output: app/build/outputs/apk/debug/app-debug.apk
              </div>
            </div>
          </article>
        </div>

        {/* Clean Contents Overview */}
        <div className="mt-12 rounded-2xl border border-[#E2E7E3] bg-[#F7F9F7] p-6">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#111815]">
            <FolderCode className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
            <span>Isi di dalam paket ZIP proyek Android</span>
          </div>
          <div className="mt-4 grid gap-x-8 gap-y-2.5 text-xs sm:grid-cols-2 lg:grid-cols-3">
            {[
              {file: 'MainActivity.kt', desc: 'WebView, cookie login, upload/download & back native'},
              {file: 'AndroidManifest.xml', desc: 'Izin internet, nama aplikasi & ikon adaptif'},
              {file: 'res/mipmap-*/', desc: 'Ikon PNG kotak & bulat 48px hingga 192px'},
              {file: 'drawable-xxxhdpi/ic_launcher_foreground.png', desc: 'Ikon adaptif 432px dengan safe zone'},
              {file: '.github/workflows/build-apk.yml', desc: 'Build otomatis menjadi app-debug.apk'},
              {file: 'assets/icon-512x512.png', desc: 'Ikon resolusi tinggi & maskable 512px'},
            ].map((entry) => (
              <div
                key={entry.file}
                className="flex flex-col border-b border-[#E4E9E5] pb-2.5 last:border-b-0 sm:border-b-0 sm:pb-0"
              >
                <span className="font-mono font-medium text-[#111815] break-all">{entry.file}</span>
                <span className="mt-0.5 text-[#5C6B64]">{entry.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
