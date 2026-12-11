import './fontFaces';
import type { FontToken, FontWeight } from './types';

type FontGroup = 'sans' | 'serif' | 'accent' | 'script';

type FontEntry = {
  family: string;
  weights: FontWeight[];
  group: FontGroup;
  isFree: boolean;
};

const FONT_IDS = [
  'display',
  'body',
  'montserrat',
  'inter',
  'rubik',
  'comfortaa',
  'playfair',
  'lora',
  'robotoSlab',
  'oswald',
  'script',
  'caveat',
  'pacifico',
] as const;

const FONT_GROUPS: FontGroup[] = ['sans', 'serif', 'accent', 'script'];

const BASE_FONTS: FontToken[] = ['display', 'body', 'script'];

const FONTS: Record<FontToken, FontEntry> = {
  display: { family: 'Unbounded, "Arial Black", sans-serif', weights: [400, 600, 800], group: 'accent', isFree: true },
  body: {
    family: 'Manrope, "Helvetica Neue", Arial, sans-serif',
    weights: [400, 500, 700],
    group: 'sans',
    isFree: true,
  },
  montserrat: { family: 'Montserrat, Arial, sans-serif', weights: [400, 600, 800], group: 'sans', isFree: true },
  inter: {
    family: 'Inter, "Helvetica Neue", Arial, sans-serif',
    weights: [400, 600, 800],
    group: 'sans',
    isFree: true,
  },
  rubik: { family: 'Rubik, Arial, sans-serif', weights: [400, 600, 800], group: 'sans', isFree: false },
  comfortaa: { family: 'Comfortaa, Arial, sans-serif', weights: [400, 600, 700], group: 'sans', isFree: false },
  playfair: { family: '"Playfair Display", Georgia, serif', weights: [400, 700, 800], group: 'serif', isFree: true },
  lora: { family: 'Lora, Georgia, serif', weights: [400, 600, 700], group: 'serif', isFree: false },
  robotoSlab: { family: '"Roboto Slab", Georgia, serif', weights: [400, 600, 800], group: 'serif', isFree: false },
  oswald: { family: 'Oswald, "Arial Narrow", sans-serif', weights: [400, 600, 700], group: 'accent', isFree: false },
  script: { family: '"Marck Script", cursive', weights: [400], group: 'script', isFree: true },
  caveat: { family: 'Caveat, cursive', weights: [400, 600, 700], group: 'script', isFree: true },
  pacifico: { family: 'Pacifico, cursive', weights: [400], group: 'script', isFree: false },
};

const isFont = (value: string): value is FontToken => FONT_IDS.some((font) => font === value);

const getGroupFonts = (group: FontGroup) => FONT_IDS.filter((font) => FONTS[font].group === group);

const fontCatalog = {
  FONT_IDS,
  FONT_GROUPS,
  BASE_FONTS,
  FONTS,
  getGroupFonts,
  isFont,
};

export { FONT_IDS, fontCatalog, type FontGroup };
