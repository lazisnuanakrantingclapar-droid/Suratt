export type IconShape = 'squircle' | 'circle' | 'rounded';
export type OrientationMode = 'portrait' | 'sensor';
export type PreviewTab = 'homescreen' | 'splash' | 'webapp';

export interface IconPreset {
  id: string;
  label: string;
  description: string;
  src: string;
  bgHex: string;
}

export interface AndroidAppConfig {
  appName: string;
  shortName: string;
  packageName: string;
  targetUrl: string;
  themeColor: string;
  accentColor: string;
  versionName: string;
  versionCode: number;
  orientation: OrientationMode;
  pullToRefresh: boolean;
  fileUploadDownload: boolean;
  keepSessionCookies: boolean;
  externalLinksInBrowser: boolean;
  iconSrc: string;
  iconBgColor: string;
}
