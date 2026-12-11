import type { DesignDocument, DesignElement, ImageElement } from '../design/types';

type PhotoField = 'src' | 'originalSrc';

const PHOTO_PREFIX = 'photo:';
const PHOTO_FIELDS: PhotoField[] = ['src', 'originalSrc'];
const ORIGINAL_SUFFIX = ':original';

const isPhotoRef = (src: string) => src.startsWith(PHOTO_PREFIX);

const getPhotoKey = (designId: string, elementId: string) => `${designId}:${elementId}`;

const getFieldKey = (designId: string, elementId: string, field: PhotoField) => {
  const key = getPhotoKey(designId, elementId);
  return field === 'src' ? key : `${key}${ORIGINAL_SUFFIX}`;
};

const getRefKey = (src: string) => src.slice(PHOTO_PREFIX.length);

const toRef = (key: string) => `${PHOTO_PREFIX}${key}`;

const toStoredImage = (designId: string, element: ImageElement): ImageElement => {
  const stored = { ...element };
  for (const field of PHOTO_FIELDS) {
    const source = element[field];
    if (source && !isPhotoRef(source)) stored[field] = toRef(getFieldKey(designId, element.id, field));
  }
  return stored;
};

const toStoredElement = (designId: string, element: DesignElement): DesignElement => {
  return element.type === 'image' ? toStoredImage(designId, element) : element;
};

const toStoredDocument = (designId: string, document: DesignDocument): DesignDocument => ({
  ...document,
  elements: document.elements.map((element) => toStoredElement(designId, element)),
});

const photoRefUtils = {
  PHOTO_FIELDS,
  isPhotoRef,
  getFieldKey,
  getRefKey,
  toRef,
  toStoredDocument,
};

export type { PhotoField };
export { photoRefUtils };
