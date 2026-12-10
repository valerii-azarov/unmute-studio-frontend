import { textLayoutUtils } from '../utils/textLayoutUtils';
import type { DesignElement, TextElement } from './types';

const STRAIGHT_MAX_WIDTH = 920;

const getStraightWidth = (element: TextElement) => {
  return Math.min(textLayoutUtils.measureNaturalWidth(element), STRAIGHT_MAX_WIDTH);
};

const syncTextBox = (previous: DesignElement, next: DesignElement): DesignElement => {
  if (previous.type !== 'text' || next.type !== 'text') return next;
  if (!previous.curve && !next.curve) return next;

  const width = next.curve ? textLayoutUtils.layoutText(next).width : getStraightWidth(next);
  if (Math.abs(width - next.width) < 0.5) return next;

  return { ...next, width, x: next.x + (next.width - width) / 2 };
};

const textBoxUtils = {
  syncTextBox,
};

export { textBoxUtils };
