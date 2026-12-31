import React, {useState} from 'react';
import {
  Calendar,
  Camera,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  MessageSquare,
  Phone,
  RotateCw,
  Settings,
  Wifi,
} from 'lucide-react';
import {AndroidAppConfig, IconShape, PreviewTab} from '../types';

interface PhonePreviewProps {
  config: AndroidAppConfig;
  iconShape: IconShape;
  onIconShapeChange: (shape: IconShape) => void;
}

const SHAPE_CLASSES: Record<IconShape, string> = {
  squircle: 'rounded-[24%]',
  circle: 'rounded-full',
  rounded: 'rounded-[14%]',
};

const DUMMY_APPS = [
  {label: 'Telepon', icon: Phone, bg: 'bg-white/14 text-white/90'},
  {label: 'Pesan', icon: MessageSquare, bg: 'bg-white/14 text-white/90'},
  {label: 'Email', icon: Mail, bg: 'bg-white/14 text-white/90'},
  {label: 'Berkas', icon: FileText, bg: 'bg-white/14 text-white/90'},
  {label: 'Kalender', icon: Calendar, bg: 'bg-white/14 text-white/90'},
  {label: 'Kamera', icon: Camera, bg: 'bg-white/14 text-white/90'},
  {label: 'Setelan', icon: Settings, bg: 'bg-white/14 text-white/90'},
];

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  config,
  iconShape,
  onIconShapeChange,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('homescreen');
  const [iframeKey, setIframeKey] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  const shapeClass = SHAPE_CLASSES[iconShape];
  const displayShortName = (config.shortName || config.appName || 'SIP Clapar').slice(0, 14);
  const cleanUrl = config.targetUrl.trim().startsWith('http')
    ? config.targetUrl.trim()
    : `https://${config.targetUrl.trim()}`;

  React.useEffect(() => {
    setImgFailed(false);
  }, [config.iconSrc]);

  return (
    <section
      id="pratinjau"
      aria-label="Pratinjau Perangkat Android"
      className="scroll-mt-24 lg:sticky lg:top-24"
    >
      <div className="rounded-2xl border border-[#E2E7E3] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EEF1EE]">
          <h2 className="font-display text-base font-semibold text-[#111815]">
            Pratinjau Android
          </h2>

          <div
            className="flex items-center gap-1 rounded-lg bg-[#F1F4F2] p-1"
            role="tablist"
            aria-label="Mode pratinjau"
          >
            {(
              [
                {id: 'homescreen', label: 'Beranda'},
                {id: 'splash', label: 'Splash'},
                {id: 'webapp', label: 'Uji Link'},
              ] as Array<{id: PreviewTab; label: string}>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#111815] shadow-xs'
                    : 'text-[#52615A] hover:text-[#111815]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Shape switcher for home screen */}
        {activeTab === 'homescreen' && (
          <div className="mt-4 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#5C6B64]">Bentuk ikon launcher</span>
            <div className="flex items-center gap-1">
              {(
                [
                  {id: 'squircle', label: 'Squircle'},
                  {id: 'circle', label: 'Bulat'},
                  {id: 'rounded', label: 'Persegi'},
                ] as Array<{id: IconShape; label: string}>
              ).map((shape) => (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => onIconShapeChange(shape.id)}
                  className={`rounded-md px-2 py-1 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    iconShape === shape.id
                      ? 'bg-[#065F46]/10 text-[#065F46]'
                      : 'text-[#5C6B64] hover:text-[#111815] hover:bg-[#F3F5F3]'
                  }`}
                >
                  {shape.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Phone Mockup Frame */}
        <div className="mt-5 flex justify-center">
          <div className="relative w-full max-w-[300px] overflow-hidden rounded-[36px] border-[7px] border-[#1A2420] bg-[#1A2420] shadow-lg">
            {/* Screen Surface */}
            <div className="relative flex h-[548px] w-full flex-col overflow-hidden rounded-[29px] bg-[#0B3B2E]">
              {/* Status Bar */}
              <div
                className="flex h-9 shrink-0 items-center justify-between px-5 text-[11px] font-medium text-white/95"
                style={{
                  backgroundColor:
                    activeTab === 'homescreen' ? 'transparent' : config.themeColor,
                }}
              >
                <span className="tabular-nums">09:41</span>
                <div className="h-3.5 w-16 rounded-full bg-[#111815]/35" aria-hidden="true" />
                <div className="flex items-center gap-1.5">
                  <Wifi className="h-3 w-3" aria-hidden="true" />
                  <span className="tabular-nums">92%</span>
                </div>
              </div>

              {/* Tab 1: Home Screen */}
              {activeTab === 'homescreen' && (
                <div
                  className="flex flex-1 flex-col justify-between px-5 pb-6 pt-5"
                  style={{
                    background: `linear-gradient(160deg, ${config.themeColor} 0%, #05261D 58%, #031913 100%)`,
                  }}
                >
                  {/* Clock Widget */}
                  <div className="text-center text-white">
                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/75">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>Kamis, 31 Des</span>
                    </div>
                    <div className="mt-0.5 font-display text-[46px] font-semibold leading-none tracking-tight tabular-nums">
                      09:41
                    </div>
                  </div>

                  {/* App Grid */}
                  <div className="my-auto pt-6">
                    <div className="grid grid-cols-4 gap-x-2.5 gap-y-5 text-center">
                      {/* Highlighted User App Icon */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`relative h-[54px] w-[54px] overflow-hidden shadow-md ring-2 ring-[#E6C56B]/85 transition-all duration-200 ${shapeClass}`}
                          style={{backgroundColor: config.iconBgColor}}
                        >
                          {imgFailed ? (
                            <div className="flex h-full w-full items-center justify-center text-white">
                              <Mail className="h-6 w-6" />
                            </div>
                          ) : (
                            <img
                              src={config.iconSrc}
                              alt={`Ikon ${config.appName}`}
                              referrerPolicy="no-referrer"
                              onError={() => setImgFailed(true)}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <span className="mt-1.5 w-full truncate text-[10px] font-semibold text-white">
                          {displayShortName}
                        </span>
                      </div>

                      {DUMMY_APPS.map((item) => {
                        const IconComp = item.icon;
                        return (
                          <div key={item.label} className="flex flex-col items-center">
                            <div
                              className={`flex h-[54px] w-[54px] items-center justify-center transition-all duration-200 ${shapeClass} ${item.bg}`}
                            >
                              <IconComp className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <span className="mt-1.5 w-full truncate text-[10px] text-white/75">
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Dock */}
                  <div className="mt-4 flex flex-col items-center gap-3">
                    <div className="flex w-full items-center justify-around rounded-2xl bg-white/10 px-3 py-2.5 backdrop-blur-sm">
                      {[Phone, MessageSquare, Mail, Camera].map((IconComp, idx) => (
                        <div
                          key={idx}
                          className={`flex h-10 w-10 items-center justify-center bg-white/12 text-white/85 ${shapeClass}`}
                        >
                          <IconComp className="h-4 w-4" aria-hidden="true" />
                        </div>
                      ))}
                    </div>
                    <div className="h-1 w-24 rounded-full bg-white/40" aria-hidden="true" />
                  </div>
                </div>
              )}

              {/* Tab 2: Splash Screen */}
              {activeTab === 'splash' && (
                <div
                  className="flex flex-1 flex-col items-center justify-between px-6 pb-8 pt-24 text-center text-white"
                  style={{backgroundColor: config.themeColor}}
                >
                  <div className="flex flex-col items-center">
                    <div
                      className="h-24 w-24 overflow-hidden rounded-[26px] shadow-xl ring-1 ring-white/20"
                      style={{backgroundColor: config.iconBgColor}}
                    >
                      {imgFailed ? (
                        <div className="flex h-full w-full items-center justify-center">
                          <Mail className="h-10 w-10 text-white" />
                        </div>
                      ) : (
                        <img
                          src={config.iconSrc}
                          alt={`Splash ${config.appName}`}
                          referrerPolicy="no-referrer"
                          onError={() => setImgFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold tracking-tight">
                      {config.appName || 'SIP LAZISNU Clapar'}
                    </h3>
                    <p className="mt-1.5 text-xs text-white/75">
                      Sistem Informasi Persuratan
                    </p>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="h-1 w-28 overflow-hidden rounded-full bg-white/20">
                      <div className="h-full w-2/3 rounded-full bg-[#E6C56B]" />
                    </div>
                    <span className="font-mono text-[10px] text-white/65 tabular-nums">
                      Versi {config.versionName || '1.0.0'}
                    </span>
                  </div>
                </div>
              )}

              {/* Tab 3: Live Embedded URL Preview */}
              {activeTab === 'webapp' && (
                <div className="flex flex-1 flex-col bg-white">
                  <div className="flex items-center gap-2 border-b border-[#E2E7E3] bg-[#F7F8F7] px-3 py-2">
                    <div className="min-w-0 flex-1 truncate font-mono text-[10px] text-[#4B5B54]">
                      {cleanUrl}
                    </div>
                    <button
                      type="button"
                      onClick={() => setIframeKey((k) => k + 1)}
                      aria-label="Muat ulang pratinjau"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#4B5B54] hover:bg-[#E7ECE8] hover:text-[#111815] cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <a
                      href={cleanUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Buka tautan di tab baru"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-[#4B5B54] hover:bg-[#E7ECE8] hover:text-[#111815]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <iframe
                    key={iframeKey}
                    src={cleanUrl}
                    title={`Pratinjau ${config.appName}`}
                    className="h-full w-full flex-1 border-0 bg-white"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    referrerPolicy="no-referrer"
                  />

                  <div className="flex items-center justify-between border-t border-[#E2E7E3] bg-[#F7F8F7] px-3 py-1.5 text-[10px] text-[#5C6B64]">
                    <span>Untuk login penuh, buka di aplikasi terpasang</span>
                    <a
                      href={cleanUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#065F46] hover:underline whitespace-nowrap shrink-0"
                    >
                      Buka
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quiet Metadata Under Mockup */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[#5C6B64]">
          <span className="font-mono">{config.packageName}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Android 7.0+ (SDK 24–34)</span>
        </div>
      </div>
    </section>
  );
};
