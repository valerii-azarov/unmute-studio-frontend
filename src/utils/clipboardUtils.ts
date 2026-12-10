import type { DesignElement } from '../design/types';

const PASTE_OFFSET = 32;

const clipboard = {
  elements: [] as DesignElement[],
  pasteCount: 0,
};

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

const clipboardUtils = {
  copy,
  getElements,
  takePasteOffset,
};

export { clipboardUtils };
