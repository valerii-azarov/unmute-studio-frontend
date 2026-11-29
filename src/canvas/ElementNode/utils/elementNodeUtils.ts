import type { DesignElement, Palette, TextElement } from '../../../design/types';
import type { TextColors } from '../../../utils/textLayoutUtils';

const TEXT_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right'];
const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const ALL_ANCHORS = [...CORNER_ANCHORS, 'top-center', 'bottom-center', 'middle-left', 'middle-right'];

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
  if (element.type === 'brand' && element.brand === 'logo') return CORNER_ANCHORS;
  return ALL_ANCHORS;
};

const elementNodeUtils = {
  getTextColors,
  getAnchors,
};

export { elementNodeUtils };
