import type { DesignDocument, DesignElement } from '../design/types';

const PHOTO_PREFIX = 'photo:';

const isPhotoRef = (src: string) => src.startsWith(PHOTO_PREFIX);

const getPhotoKey = (designId: string, elementId: string) => `${designId}:${elementId}`;

const getRefKey = (src: string) => src.slice(PHOTO_PREFIX.length);

const toRef = (key: string) => `${PHOTO_PREFIX}${key}`;

const toStoredElement = (designId: string, element: DesignElement): DesignElement => {
  if (element.type !== 'image' || !element.src || isPhotoRef(element.src)) return element;
  return { ...element, src: toRef(getPhotoKey(designId, element.id)) };
};

const toStoredDocument = (designId: string, document: DesignDocument): DesignDocument => ({
  ...document,
  elements: document.elements.map((element) => toStoredElement(designId, element)),
});

const photoRefUtils = {
  isPhotoRef,
  getPhotoKey,
  getRefKey,
  toRef,
  toStoredDocument,
};

export { photoRefUtils };
