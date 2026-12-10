import type { Format, Values } from '../../../content/types';
import { fitUtils } from '../../../utils/fitUtils';

const TITLE_WIDTH = 920;
const TEXT_SIZE: Record<Format, number> = { post: 40, square: 36, story: 44 };
const LONG_TEXT_LENGTH = 220;
const LONG_TEXT_SHRINK = 4;

const TITLE_STEPS: Record<Format, [number, number][]> = {
  post: [
    [16, 112],
    [30, 96],
    [Infinity, 82],
  ],
  square: [
    [16, 96],
    [30, 84],
    [Infinity, 72],
  ],
  story: [
    [16, 124],
    [30, 108],
    [Infinity, 92],
  ],
};

const getTitleSize = (title: string, format: Format) => {
  return fitUtils.fitFontSize(title, { steps: TITLE_STEPS[format], width: TITLE_WIDTH });
};

const getTextSize = (text: string, format: Format) => {
  const isLongText = fitUtils.plainText(text).length > LONG_TEXT_LENGTH;
  return TEXT_SIZE[format] - (isLongText ? LONG_TEXT_SHRINK : 0);
};

const getEyebrow = (values: Values) => {
  return [values.number.trim(), values.label.trim()].filter(Boolean).join(' — ');
};

const quoteUtils = {
  getTitleSize,
  getTextSize,
  getEyebrow,
};

export { quoteUtils };
