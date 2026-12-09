import type { CSSProperties, KeyboardEvent } from 'react';
import { designTokens } from '../../../design/designTokens';
import type { Palette, TextElement } from '../../../design/types';

const MARKER_INDENT_PX = 28;
const MARKER_FONT_SIZE_PX = 22;
const MARKER_INDENT_EM = MARKER_INDENT_PX / MARKER_FONT_SIZE_PX;

const getTextareaStyle = (element: TextElement, palette: Palette): CSSProperties => {
  return {
    left: element.x,
    top: element.y,
    width: element.width,
    transform: `rotate(${element.rotation}deg)`,
    fontFamily: designTokens.FONT_FAMILIES[element.font],
    fontWeight: element.fontWeight,
    fontSize: element.fontSize,
    lineHeight: element.lineHeight,
    letterSpacing: `${element.letterSpacing}em`,
    textTransform: element.uppercase ? 'uppercase' : 'none',
    textAlign: element.align,
    textIndent: element.marker ? `${MARKER_INDENT_EM}em` : 0,
    color: palette[element.color],
    opacity: element.opacity,
    caretColor: palette.lime,
  };
};

const isFinishKey = (event: KeyboardEvent<HTMLTextAreaElement>) => {
  if (event.key === 'Escape') return true;
  return event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing;
};

const textEditOverlayUtils = {
  getTextareaStyle,
  isFinishKey,
};

export { textEditOverlayUtils };
