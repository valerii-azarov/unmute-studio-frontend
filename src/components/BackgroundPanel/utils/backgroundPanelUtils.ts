import { FORMATS } from '../../../content/formats';
import type { BackgroundPattern, ColorToken, DesignDocument, DesignElement } from '../../../design/types';

const DEFAULT_SIZE = 48;
const DEFAULT_OPACITY = 0.35;

const isPageBackground = (element: DesignElement, document: DesignDocument, pageOffset: number) => {
  const { width, height } = FORMATS[document.format];
  const isFull = element.width >= width && element.height >= height;
  return element.type === 'image' && element.x === pageOffset && element.y === 0 && isFull;
};

const getDimmerIndex = (document: DesignDocument, pageOffset: number) => {
  const lastBackground = document.elements.findLastIndex((element) => isPageBackground(element, document, pageOffset));
  return lastBackground + 1;
};

const getContrastToken = (background: ColorToken): ColorToken => (background === 'fg' ? 'bg' : 'fg');

const createPattern = (id: BackgroundPattern['id'], document: DesignDocument): BackgroundPattern => {
  const current = document.backgroundPattern;
  if (current) return { ...current, id };
  return { id, color: getContrastToken(document.background), size: DEFAULT_SIZE, opacity: DEFAULT_OPACITY };
};

const backgroundPanelUtils = {
  getDimmerIndex,
  getContrastToken,
  createPattern,
};

export { backgroundPanelUtils };
