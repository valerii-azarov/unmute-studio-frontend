import { tableLayoutUtils } from '../utils/tableLayoutUtils';
import { textLayoutUtils } from '../utils/textLayoutUtils';
import type { DesignElement, TableElement, TextElement } from './types';

const STRAIGHT_MAX_WIDTH = 920;
const SIZE_EPSILON = 0.5;

const getStraightWidth = (element: TextElement) => {
  return Math.min(textLayoutUtils.measureNaturalWidth(element), STRAIGHT_MAX_WIDTH);
};

const syncCurvedText = (previous: DesignElement, next: TextElement): DesignElement => {
  if (previous.type !== 'text' || (!previous.curve && !next.curve)) return next;

  const width = next.curve ? textLayoutUtils.layoutText(next).width : getStraightWidth(next);
  if (Math.abs(width - next.width) < SIZE_EPSILON) return next;

  return { ...next, width, x: next.x + (next.width - width) / 2 };
};

const syncTable = (next: TableElement): DesignElement => {
  const height = tableLayoutUtils.layoutTable(next).height;
  return Math.abs(height - next.height) < SIZE_EPSILON ? next : { ...next, height };
};

const syncBox = (previous: DesignElement, next: DesignElement): DesignElement => {
  if (next.type === 'text') return syncCurvedText(previous, next);
  if (next.type === 'table') return syncTable(next);
  return next;
};

const elementBoxUtils = {
  syncBox,
};

export { elementBoxUtils };
