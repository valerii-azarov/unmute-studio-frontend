import type Konva from 'konva';
import { photoRefUtils } from '../designs/photoRefUtils';
import { DEFAULT_DECOR } from '../photo/photoPresets';
import type { DesignElement, ImageElement } from './types';

const FRONT_NAME = 'front';
const SOURCE_ATTR = 'sourceId';
const SYNCED_ATTRS = ['x', 'y', 'scaleX', 'scaleY', 'rotation', 'offsetX', 'offsetY'];

const hasFront = (element: DesignElement): element is ImageElement => {
  if (element.type !== 'image' || !element.isPersonInFront || !element.originalSrc) return false;
  return !photoRefUtils.isPhotoRef(element.src) && !element.hidden;
};

const toBase = (element: ImageElement): ImageElement => {
  if (!hasFront(element) || element.backdrop) return element;
  return { ...element, src: element.originalSrc ?? element.src };
};

const toFront = (element: ImageElement): ImageElement => ({
  ...element,
  backdrop: undefined,
  edits: element.edits ? { ...element.edits, decor: DEFAULT_DECOR } : undefined,
});

const syncFronts = (stage: Konva.Stage | null) => {
  if (!stage) return;

  const elements = stage.find('.element');
  stage.find(`.${FRONT_NAME}`).forEach((front) => {
    const source = elements.find((node) => node.id() === front.getAttr(SOURCE_ATTR));
    if (!source) return;

    SYNCED_ATTRS.forEach((attr) => front.setAttr(attr, source.getAttr(attr)));
  });
};

const personFrontUtils = {
  FRONT_NAME,
  SOURCE_ATTR,
  hasFront,
  toBase,
  toFront,
  syncFronts,
};

export { personFrontUtils };
