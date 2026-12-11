import {
  PAIR_BODY,
  PAIR_HEADING,
  PAIR_LETTER_SPACING,
  PAIR_LINE_HEIGHT,
  type FontPair,
  type TextLine,
} from '../../../content/textPresets';

const MARKUP_SIGNS = /[*~]/g;

const stripMarkup = (text: string) => text.replace(MARKUP_SIGNS, '');

const getPairLines = ({ heading, body }: FontPair): TextLine[] => [
  {
    preset: 'heading',
    text: PAIR_HEADING,
    patch: { letterSpacing: PAIR_LETTER_SPACING, lineHeight: PAIR_LINE_HEIGHT, ...heading },
  },
  { preset: 'body', text: PAIR_BODY, patch: body },
];

const getPairFonts = ({ heading, body }: FontPair) => [heading.font, body.font];

const textPanelUtils = {
  stripMarkup,
  getPairLines,
  getPairFonts,
};

export { textPanelUtils };
