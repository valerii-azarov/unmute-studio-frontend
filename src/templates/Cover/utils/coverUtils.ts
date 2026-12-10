import type { Format } from '../../../content/types';
import { fitUtils } from '../../../utils/fitUtils';

const TITLE_WIDTH = 920;

const TITLE_STEPS: Record<Format, [number, number][]> = {
  post: [
    [12, 180],
    [24, 148],
    [40, 122],
    [Infinity, 100],
  ],
  square: [
    [12, 160],
    [24, 132],
    [40, 108],
    [Infinity, 90],
  ],
  story: [
    [12, 180],
    [24, 156],
    [40, 132],
    [Infinity, 110],
  ],
};

const getTitleSize = (title: string, format: Format) => {
  return fitUtils.fitFontSize(title, { steps: TITLE_STEPS[format], width: TITLE_WIDTH });
};

const coverUtils = {
  getTitleSize,
};

export { coverUtils };
