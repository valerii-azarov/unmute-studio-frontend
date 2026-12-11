import type { Theme } from '../content/types';
import type { Palette } from './types';

const PALETTE_IDS = ['coral', 'night', 'forest', 'plum', 'graphite', 'sand', 'sky', 'mint', 'blush', 'sheet'] as const;

type PaletteId = (typeof PALETTE_IDS)[number];

type PalettePreset = {
  theme: Theme;
  isFree: boolean;
  palette: Palette;
};

type PaletteColors = {
  bg: string;
  fg: string;
  muted: string;
  faint: string;
  line: string;
  accent: string;
  onAccent: string;
};

const toPalette = ({ bg, fg, muted, faint, line, accent, onAccent }: PaletteColors): Palette => ({
  bg,
  fg,
  'fg-2': muted,
  'fg-3': faint,
  line,
  lime: accent,
  'on-lime': onAccent,
  outline: line,
  wave: accent,
});

const PALETTE_PRESETS: Record<PaletteId, PalettePreset> = {
  coral: {
    theme: 'dark',
    isFree: true,
    palette: toPalette({
      bg: '#121014',
      fg: '#f3eee8',
      muted: '#a9a3a0',
      faint: '#5c5658',
      line: '#2c2729',
      accent: '#ff6b4a',
      onAccent: '#121014',
    }),
  },
  night: {
    theme: 'dark',
    isFree: false,
    palette: toPalette({
      bg: '#0b1020',
      fg: '#e8ecf5',
      muted: '#9aa3b8',
      faint: '#4d5670',
      line: '#1e2640',
      accent: '#5b8cff',
      onAccent: '#0b1020',
    }),
  },
  forest: {
    theme: 'dark',
    isFree: false,
    palette: toPalette({
      bg: '#0f1a14',
      fg: '#eceee6',
      muted: '#a0ae9f',
      faint: '#4f5e52',
      line: '#22332a',
      accent: '#f2c14e',
      onAccent: '#0f1a14',
    }),
  },
  plum: {
    theme: 'dark',
    isFree: false,
    palette: toPalette({
      bg: '#1a0f1f',
      fg: '#f4ecf2',
      muted: '#b5a2b3',
      faint: '#604e62',
      line: '#332338',
      accent: '#ff7ac6',
      onAccent: '#1a0f1f',
    }),
  },
  graphite: {
    theme: 'dark',
    isFree: false,
    palette: toPalette({
      bg: '#151515',
      fg: '#f5f5f5',
      muted: '#a8a8a8',
      faint: '#555555',
      line: '#2b2b2b',
      accent: '#ffffff',
      onAccent: '#151515',
    }),
  },
  sand: {
    theme: 'light',
    isFree: true,
    palette: toPalette({
      bg: '#f4ebdd',
      fg: '#2b2118',
      muted: '#6e5f4f',
      faint: '#a8977f',
      line: '#e0d2bc',
      accent: '#d9572b',
      onAccent: '#f4ebdd',
    }),
  },
  sky: {
    theme: 'light',
    isFree: false,
    palette: toPalette({
      bg: '#eaf2fb',
      fg: '#0e2240',
      muted: '#4a5d7a',
      faint: '#8c9db5',
      line: '#cbd9ea',
      accent: '#2f6bff',
      onAccent: '#ffffff',
    }),
  },
  mint: {
    theme: 'light',
    isFree: false,
    palette: toPalette({
      bg: '#e7f4ee',
      fg: '#0f2a21',
      muted: '#47665a',
      faint: '#8aa89b',
      line: '#c7e2d5',
      accent: '#0e9f6e',
      onAccent: '#ffffff',
    }),
  },
  blush: {
    theme: 'light',
    isFree: false,
    palette: toPalette({
      bg: '#fbe9ec',
      fg: '#3a1520',
      muted: '#7a4f5a',
      faint: '#b88e98',
      line: '#f0ccd4',
      accent: '#e23e6b',
      onAccent: '#ffffff',
    }),
  },
  sheet: {
    theme: 'light',
    isFree: true,
    palette: toPalette({
      bg: '#ffffff',
      fg: '#111111',
      muted: '#5a5a5a',
      faint: '#9a9a9a',
      line: '#e3e3e3',
      accent: '#111111',
      onAccent: '#ffffff',
    }),
  },
};

const isPaletteId = (value: unknown): value is PaletteId => PALETTE_IDS.some((id) => id === value);

const palettePresets = {
  PALETTE_IDS,
  PALETTE_PRESETS,
  isPaletteId,
};

export { palettePresets, type PaletteId };
