import type { CopiedTextStyle } from '../design/textStyles';
import type { DesignElement } from '../design/types';

const PASTE_OFFSET = 32;

const clipboard = {
  elements: [] as DesignElement[],
  pasteCount: 0,
  textStyle: null as CopiedTextStyle | null,
};

const listeners = new Set<() => void>();

const copy = (elements: DesignElement[], isCut = false) => {
  if (!elements.length) return;

  clipboard.elements = elements;
  clipboard.pasteCount = isCut ? 0 : 1;
};

const takePasteOffset = () => {
  const offset = clipboard.pasteCount * PASTE_OFFSET;
  clipboard.pasteCount += 1;
  return offset;
};

const getElements = () => clipboard.elements;

const copyTextStyle = (style: CopiedTextStyle) => {
  clipboard.textStyle = style;
  listeners.forEach((listener) => listener());
};

const getTextStyle = () => clipboard.textStyle;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const clipboardUtils = {
  copy,
  getElements,
  takePasteOffset,
  copyTextStyle,
  getTextStyle,
  subscribe,
};

export { clipboardUtils };
