import React, {useRef, useState} from 'react';
import {
  Check,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {ApkGuideSection} from './components/ApkGuideSection';
import {Header} from './components/Header';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PhonePreview} from './components/PhonePreview';
import {PWAInstallButton} from './components/PWAInstallButton';
import {AndroidAppConfig, IconShape, OrientationMode} from './types';
import {
  downloadSingleIconPng,
  generateAndDownloadAndroidZip,
} from './utils/androidProjectGenerator';
import {
  DEFAULT_TARGET_URL,
  ICON_PRESETS,
  THEME_COLOR_OPTIONS,
} from './utils/iconPresets';

const INITIAL_CONFIG: AndroidAppConfig = {
  appName: 'SIP LAZISNU Clapar',
  shortName: 'SIP Clapar',
  packageName: 'org.lazisnu.clapar.sip',
  targetUrl: DEFAULT_TARGET_URL,
  themeColor: '#065F46',
  accentColor: '#C49A3A',
  versionName: '1.0.0',
  versionCode: 1,
  orientation: 'portrait',
  pullToRefresh: true,
  fileUploadDownload: true,
  keepSessionCookies: true,
  externalLinksInBrowser: true,
  iconSrc: ICON_PRESETS[0].src,
  iconBgColor: ICON_PRESETS[0].bgHex,
};

export default function App() {
  const [config, setConfig] = useState<AndroidAppConfig>(INITIAL_CONFIG);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(ICON_PRESETS[0].id);
  const [customIconName, setCustomIconName] = useState<string | null>(null);
  const [iconShape, setIconShape] = useState<IconShape>('squircle');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDownloadingIcon, setIsDownloadingIcon] = useState(false);
  const [feedback, setFeedback] = useState<{type: 'success' | 'error'; message: string} | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({type, message});
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = ICON_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setCustomIconName(null);
    setConfig((prev) => ({
      ...prev,
      iconSrc: preset.src,
      iconBgColor: preset.bgHex,
    }));
  };

  const handleUploadIcon = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showFeedback('error', 'Pilih file gambar berformat PNG, JPG, atau WebP.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedPresetId('custom');
        setCustomIconName(file.name);
        setConfig((prev) => ({
          ...prev,
          iconSrc: reader.result as string,
        }));
        showFeedback('success', `Ikon kustom "${file.name}" berhasil diterapkan.`);
      }
    };
    reader.onerror = () => {
      showFeedback('error', 'Gagal membaca file gambar ikon.');
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadZip = async () => {
    if (!config.targetUrl.trim()) {
      showFeedback('error', 'URL target aplikasi tidak boleh kosong.');
      return;
    }
    setIsGenerating(true);
    try {
      await generateAndDownloadAndroidZip(config);
      showFeedback(
        'success',
        'Paket proyek Android (.zip) berhasil diunduh beserta ikon dan workflow build APK.'
      );
    } catch (error) {
      showFeedback(
        'error',
        error instanceof Error ? error.message : 'Gagal menyiapkan paket proyek Android.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadIcon = async (variant: 'standard' | 'maskable') => {
    setIsDownloadingIcon(true);
    try {
      await downloadSingleIconPng(config, variant);
      showFeedback(
        'success',
        variant === 'maskable'
          ? 'Ikon maskable 512×512 PNG berhasil diunduh.'
          : 'Ikon utama 512×512 PNG berhasil diunduh.'
      );
    } catch {
      showFeedback('error', 'Gagal membuat file PNG ikon aplikasi.');
    } finally {
      setIsDownloadingIcon(false);
    }
  };

  const handleReset = () => {
    setConfig(INITIAL_CONFIG);
    setSelectedPresetId(ICON_PRESETS[0].id);
    setCustomIconName(null);
    setIconShape('squircle');
    if (fileInputRef.current) fileInputRef.current.value = '';
    showFeedback('success', 'Konfigurasi dikembalikan ke pengaturan awal SIP LAZISNU Clapar.');
  };

  const toggleFeature = (
    key: 'pullToRefresh' | 'fileUploadDownload' | 'keepSessionCookies' | 'externalLinksInBrowser'
  ) => {
    setConfig((prev) => ({...prev, [key]: !prev[key]}));
  };

  return (
    <div id="beranda" className="min-h-screen bg-[#F6F8F6] text-[#111815]">
      <Header onDownloadZip={handleDownloadZip} isGenerating={isGenerating} />

      <main>
        {/* Hero & Studio Workspace */}
        <section className="mx-auto max-w-[1200px] px-6 pb-16 pt-10 lg:px-8 lg:pt-14">
          {/* Clean Editorial Heading */}
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52615A]">
              <span>LAZISNU Anak Ranting Clapar</span>
              <span aria-hidden="true">·</span>
              <span>Sistem Informasi Persuratan</span>
              <span aria-hidden="true">·</span>
              <a
                href={DEFAULT_TARGET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[#065F46] hover:underline"
              >
                <span>daffa.lazisnuanakrantingclapar.dpdns.org/sip/</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-tight text-[#111815] [text-wrap:balance]">
              Paket aplikasi Android untuk SIP LAZISNU Clapar
            </h1>

            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4B5B54]">
              Pilih ikon aplikasi yang menarik, sesuaikan identitas Android, lalu unduh proyek
              Android lengkap siap dikompilasi menjadi file <span className="font-mono text-[13px] text-[#111815]">.apk</span>{' '}
              melalui GitHub Actions atau pasang langsung sebagai aplikasi web (PWA) di HP Anda.
            </p>

            {/* Primary Action Row */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={isGenerating}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#065F46] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#044A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isGenerating ? 'Menyusun Paket ZIP...' : 'Unduh Paket Android (.zip)'}</span>
              </button>

              <PWAInstallButton />

              <button
                type="button"
                onClick={() => handleDownloadIcon('standard')}
                disabled={isDownloadingIcon}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#3C4B44] transition-colors hover:bg-[#E9EEEA] hover:text-[#111815] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImageIcon className="h-4 w-4 text-[#065F46]" aria-hidden="true" />
                <span>Unduh Ikon 512px</span>
              </button>
            </div>

            {feedback && (
              <div
                role="status"
                className={`mt-4 inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'border-[#065F46]/25 bg-[#ECFDF5] text-[#065F46]'
                    : 'border-[#B91C1C]/25 bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                {feedback.type === 'success' && <Check className="h-3.5 w-3.5 shrink-0" />}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>

          {/* 2-Column Balanced Studio Layout */}
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1.25fr)_360px] xl:gap-12">
            {/* Left Column: Icon Picker & Config */}
            <div className="space-y-8">
              {/* Icon Selection Section */}
              <section
                id="ikon"
                className="scroll-mt-24 rounded-2xl border border-[#E2E7E3] bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#111815]">
                      Pilih ikon aplikasi Android
                    </h2>
                    <p className="mt-1 text-sm text-[#52615A]">
                      Seluruh ukuran launcher (48px sampai 512px dan ikon adaptif) dibuat otomatis.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={handleUploadIcon}
                      aria-label="Unggah ikon sendiri"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#CBD4CE] bg-white px-3.5 py-2 text-xs font-medium text-[#111815] transition-colors hover:bg-[#F3F5F3] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-[#065F46]" aria-hidden="true" />
                      <span>Unggah Logo Sendiri</span>
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {ICON_PRESETS.map((preset) => {
                    const isSelected = selectedPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`group flex flex-col items-start rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#065F46] bg-[#065F46]/[0.04]'
                            : 'border-[#E6EBE7] bg-white hover:border-[#B9C5BD]'
                        }`}
                      >
                        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#065F46]">
                          <img
                            src={preset.src}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="mt-3 flex w-full items-center justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-[#111815]">
                            {preset.label}
                          </span>
                          {isSelected && (
                            <Check className="h-4 w-4 shrink-0 text-[#065F46]" aria-hidden="true" />
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#5C6B64]">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {customIconName && (
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#ECEFED] pt-4 text-xs">
                    <span className="text-[#4B5B54]">
                      Ikon aktif: <strong className="text-[#111815]">{customIconName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSelectPreset(ICON_PRESETS[0].id)}
                      className="font-medium text-[#065F46] hover:underline cursor-pointer"
                    >
                      Gunakan preset bawaan
                    </button>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEFED] pt-4">
                  <span className="text-xs text-[#5C6B64]">
                    Perlu ikon saja untuk layanan konversi lain?
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadIcon('standard')}
                      disabled={isDownloadingIcon}
                      className="text-xs font-medium text-[#065F46] hover:underline cursor-pointer"
                    >
                      PNG 512×512
                    </button>
                    <span className="text-[#C4CDC7]" aria-hidden="true">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadIcon('maskable')}
                      disabled={isDownloadingIcon}
                      className="text-xs font-medium text-[#065F46] hover:underline cursor-pointer"
                    >
                      PNG Maskable (safe zone)
                    </button>
                  </div>
                </div>
              </section>

              {/* App Configuration Form */}
              <section
                id="konfigurasi"
                className="scroll-mt-24 rounded-2xl border border-[#E2E7E3] bg-white p-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[#EEF1EE] pb-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#111815]">
                      Identitas & fitur aplikasi Android
                    </h2>
                    <p className="mt-1 text-sm text-[#52615A]">
                      Pengaturan ini langsung diterapkan ke kode Android dan pratinjau di samping.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#52615A] hover:bg-[#F1F4F2] hover:text-[#111815] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="target-url"
                      className="block text-xs font-semibold text-[#2F3B36]"
                    >
                      Tautan Web Target
                    </label>
                    <input
                      id="target-url"
                      type="url"
                      value={config.targetUrl}
                      onChange={(e) => setConfig((prev) => ({...prev, targetUrl: e.target.value}))}
                      className="mt-1.5 w-full rounded-lg border border-[#CFD7D2] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111815] focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                    />
                    <p className="mt-1.5 text-xs text-[#5C6B64]">
                      Menggunakan garis miring di akhir (/sip/) agar langsung memuat halaman login
                      tanpa pengalihan tambahan.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="app-name"
                      className="block text-xs font-semibold text-[#2F3B36]"
                    >
                      Nama Lengkap Aplikasi
                    </label>
                    <input
                      id="app-name"
                      type="text"
                      value={config.appName}
                      onChange={(e) => setConfig((prev) => ({...prev, appName: e.target.value}))}
                      className="mt-1.5 w-full rounded-lg border border-[#CFD7D2] bg-white px-3.5 py-2.5 text-sm text-[#111815] focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="short-name"
                      className="block text-xs font-semibold text-[#2F3B36]"
                    >
                      Label di Layar Utama (maks. 12 huruf)
                    </label>
                    <input
                      id="short-name"
                      type="text"
                      maxLength={14}
                      value={config.shortName}
                      onChange={(e) => setConfig((prev) => ({...prev, shortName: e.target.value}))}
                      className="mt-1.5 w-full rounded-lg border border-[#CFD7D2] bg-white px-3.5 py-2.5 text-sm text-[#111815] focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="package-name"
                      className="block text-xs font-semibold text-[#2F3B36]"
                    >
                      ID Paket Android
                    </label>
                    <input
                      id="package-name"
                      type="text"
                      value={config.packageName}
                      onChange={(e) =>
                        setConfig((prev) => ({...prev, packageName: e.target.value}))
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#CFD7D2] bg-white px-3.5 py-2.5 font-mono text-sm text-[#111815] focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="version-name"
                        className="block text-xs font-semibold text-[#2F3B36]"
                      >
                        Versi
                      </label>
                      <input
                        id="version-name"
                        type="text"
                        value={config.versionName}
                        onChange={(e) =>
                          setConfig((prev) => ({...prev, versionName: e.target.value}))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#CFD7D2] bg-white px-3 py-2.5 font-mono text-sm tabular-nums text-[#111815] focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="orientation"
                        className="block text-xs font-semibold text-[#2F3B36]"
                      >
                        Orientasi
                      </label>
                      <select
                        id="orientation"
                        value={config.orientation}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            orientation: e.target.value as OrientationMode,
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#CFD7D2] bg-white px-3 py-2.5 text-sm text-[#111815] focus:border-[#065F46] focus:outline-none focus:ring-2 focus:ring-[#065F46]/15"
                      >
                        <option value="portrait">Vertikal</option>
                        <option value="sensor">Otomatis</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Theme Color Selector */}
                <div className="mt-6 border-t border-[#EEF1EE] pt-5">
                  <span className="block text-xs font-semibold text-[#2F3B36]">
                    Warna Bilah Status & Splash Screen
                  </span>
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    {THEME_COLOR_OPTIONS.map((swatch) => {
                      const active = config.themeColor.toLowerCase() === swatch.hex.toLowerCase();
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() =>
                            setConfig((prev) => ({
                              ...prev,
                              themeColor: swatch.hex,
                              iconBgColor: swatch.darkHex,
                            }))
                          }
                          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#065F46] bg-[#065F46]/8 text-[#111815]'
                              : 'border-[#DCE2DD] bg-white text-[#4B5B54] hover:border-[#B9C5BD]'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-sm border border-black/10"
                            style={{backgroundColor: swatch.hex}}
                            aria-hidden="true"
                          />
                          <span>{swatch.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* WebView Feature Toggles */}
                <div className="mt-6 border-t border-[#EEF1EE] pt-5">
                  <span className="block text-xs font-semibold text-[#2F3B36]">
                    Fitur WebView Android yang disertakan
                  </span>
                  <div className="mt-3 divide-y divide-[#EEF1EE]">
                    {(
                      [
                        {
                          key: 'keepSessionCookies',
                          title: 'Simpan sesi login otomatis',
                          desc: 'Mempertahankan cookie PHPSESSID agar pengurus tidak perlu login ulang setiap membuka aplikasi.',
                        },
                        {
                          key: 'fileUploadDownload',
                          title: 'Unggah & unduh lampiran surat',
                          desc: 'Mendukung pemilihan file PDF/foto dan pengunduhan dokumen ke folder Downloads.',
                        },
                        {
                          key: 'pullToRefresh',
                          title: 'Tarik ke bawah untuk muat ulang',
                          desc: 'Menambahkan gestur pull-to-refresh native di dalam layar aplikasi.',
                        },
                        {
                          key: 'externalLinksInBrowser',
                          title: 'Buka tautan luar di browser/WhatsApp',
                          desc: 'Mengarahkan link wa.me, telepon, email, dan domain luar ke aplikasi terkait.',
                        },
                      ] as const
                    ).map((item) => {
                      const checked = config[item.key];
                      return (
                        <label
                          key={item.key}
                          className="flex cursor-pointer items-start justify-between gap-4 py-3.5"
                        >
                          <div>
                            <div className="text-sm font-medium text-[#111815]">{item.title}</div>
                            <div className="mt-0.5 text-xs leading-relaxed text-[#5C6B64]">
                              {item.desc}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFeature(item.key)}
                            className="mt-1 h-4 w-4 shrink-0 rounded accent-[#065F46] cursor-pointer"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Live Android Phone Preview */}
            <PhonePreview
              config={config}
              iconShape={iconShape}
              onIconShapeChange={setIconShape}
            />
          </div>
        </section>

        {/* How to Compile APK Section */}
        <ApkGuideSection config={config} />
      </main>

      <footer className="border-t border-[#E2E7E3] bg-[#F6F8F6] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-3 px-6 text-xs text-[#5C6B64] sm:flex-row sm:items-center lg:px-8">
          <span>SIP LAZISNU Anak Ranting Clapar</span>
          <a
            href={DEFAULT_TARGET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono hover:text-[#065F46] hover:underline"
          >
            daffa.lazisnuanakrantingclapar.dpdns.org/sip/
          </a>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
