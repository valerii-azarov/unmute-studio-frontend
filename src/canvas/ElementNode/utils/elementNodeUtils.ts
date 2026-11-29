import type { DesignElement, Palette, TextElement } from '../../../design/types';
import type { TextColors } from '../../../utils/textLayoutUtils';

const TEXT_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right'];
const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const ALL_ANCHORS = [...CORNER_ANCHORS, 'top-center', 'bottom-center', 'middle-left', 'middle-right'];
const SIDE_ANCHORS = ['middle-left', 'middle-right'];

const getTextColors = (element: TextElement, palette: Palette): TextColors => {
  return {
    text: palette[element.color],
    accent: palette.lime,
    onAccent: palette['on-lime'],
    mute: palette.lime,
    marker: palette.lime,
    outline: element.outline ? palette[element.color] : undefined,
  };
};

const getAnchors = (element: DesignElement) => {
  if (element.type === 'text') return TEXT_ANCHORS;
  if (element.type === 'brand' && element.brand !== 'soundWave') return CORNER_ANCHORS;
  if (element.type === 'shape' && element.shape === 'line') return SIDE_ANCHORS;
  return ALL_ANCHORS;
};

const keepsRatio = (element: DesignElement) => {
  return element.type !== 'shape' || element.shape === 'ellipse';
};

const elementNodeUtils = {
  keepsRatio,
  getTextColors,
  getAnchors,
};

export { elementNodeUtils };
