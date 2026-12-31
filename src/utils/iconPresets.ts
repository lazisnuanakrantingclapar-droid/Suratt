import {IconPreset} from '../types';

export const DEFAULT_TARGET_URL = 'https://daffa.lazisnuanakrantingclapar.dpdns.org/sip/';

export const ICON_PRESETS: IconPreset[] = [
  {
    id: 'emerald-seal',
    label: 'Segel Bintang Zamrud',
    description: 'Amplop putih bersih dengan segel bintang emas di atas gradasi hijau zamrud.',
    src: '/src/assets/images/sip_icon_emerald_1798680531576.jpg',
    bgHex: '#065F46',
  },
  {
    id: 'clean-ring',
    label: 'Arsip Cincin Emas',
    description: 'Ikon surat terbuka yang tegas di dalam cincin emas bergaya kelembagaan.',
    src: '/src/assets/images/sip_icon_clean_1798680533921.jpg',
    bgHex: '#065F46',
  },
  {
    id: 'gold-crest',
    label: 'Emas Hijau Tua',
    description: 'Nuansa logam emas bertekstur dengan lengkung sabit di atas hijau hutan gelap.',
    src: '/src/assets/images/sip_icon_gold_1798680534777.jpg',
    bgHex: '#052E24',
  },
];

export const THEME_COLOR_OPTIONS = [
  {label: 'Zamrud NU', hex: '#065F46', darkHex: '#044E3B'},
  {label: 'Hijau Hutan', hex: '#14532D', darkHex: '#0D3B1F'},
  {label: 'Tosca Gelap', hex: '#115E59', darkHex: '#0B433F'},
  {label: 'Pinus Klasik', hex: '#052E24', darkHex: '#031F18'},
];
