import type { Theme } from '../content/types';
import { palettePresets } from './palettePresets';
import type { ColorToken, DesignDocument, FontToken, FontWeight, Palette } from './types';

const BRAND_COLORS = {
  ink: '#0a0a0b',
  paper: '#edebe6',
  lime: '#c8ff3d',
  grey1: '#c9c8c3',
  grey2: '#a3a3a8',
  grey3: '#8a8a8f',
  grey4: '#55555a',
  line: '#2a2a2e',
};

const PALETTES: Record<Theme, Palette> = {
  dark: {
    bg: BRAND_COLORS.ink,
    fg: BRAND_COLORS.paper,
    'fg-2': BRAND_COLORS.grey2,
    'fg-3': BRAND_COLORS.grey4,
    line: BRAND_COLORS.line,
    lime: BRAND_COLORS.lime,
    'on-lime': BRAND_COLORS.ink,
    outline: BRAND_COLORS.line,
    wave: BRAND_COLORS.lime,
  },
  light: {
    bg: BRAND_COLORS.paper,
    fg: BRAND_COLORS.ink,
    'fg-2': BRAND_COLORS.grey4,
    'fg-3': BRAND_COLORS.grey3,
    line: BRAND_COLORS.grey1,
    lime: BRAND_COLORS.lime,
    'on-lime': BRAND_COLORS.ink,
    outline: BRAND_COLORS.grey1,
    wave: BRAND_COLORS.ink,
  },
};

const FONT_FAMILIES: Record<FontToken, string> = {
  display: 'Unbounded, "Arial Black", sans-serif',
  body: 'Manrope, "Helvetica Neue", Arial, sans-serif',
  script: '"Marck Script", cursive',
};

const FONT_WEIGHTS: Record<FontToken, FontWeight[]> = {
  display: [400, 600, 800],
  body: [400, 500, 700],
  script: [400],
};

const FONT_TOKENS: FontToken[] = ['display', 'body', 'script'];

const BACKGROUND_TOKENS: ColorToken[] = ['bg', 'fg', 'lime', 'fg-2', 'fg-3', 'line'];

const getPalette = ({ theme, paletteId }: Pick<DesignDocument, 'theme' | 'paletteId'>) => {
  return paletteId ? palettePresets.PALETTE_PRESETS[paletteId].palette : PALETTES[theme];
};

const designTokens = {
  PALETTES,
  getPalette,
  BACKGROUND_TOKENS,
  FONT_TOKENS,
  FONT_FAMILIES,
  FONT_WEIGHTS,
};

export { designTokens };
