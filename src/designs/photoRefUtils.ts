import type { DesignDocument, DesignElement } from '../design/types';

type PhotoField = 'src' | 'originalSrc' | 'photoFill';

type PhotoSource = {
  field: PhotoField;
  source: string;
};

const PHOTO_PREFIX = 'photo:';
const FIELD_SUFFIXES: Record<PhotoField, string> = { src: '', originalSrc: ':original', photoFill: ':fill' };

const isPhotoRef = (src: string) => src.startsWith(PHOTO_PREFIX);

const getFieldKey = (designId: string, elementId: string, field: PhotoField) => {
  return `${designId}:${elementId}${FIELD_SUFFIXES[field]}`;
};

const getRefKey = (src: string) => src.slice(PHOTO_PREFIX.length);

const toRef = (key: string) => `${PHOTO_PREFIX}${key}`;

const readSources = (element: DesignElement): PhotoSource[] => {
  if (element.type === 'text') return element.photoFill ? [{ field: 'photoFill', source: element.photoFill }] : [];
  if (element.type !== 'image') return [];

  const sources: PhotoSource[] = [];
  if (element.src) sources.push({ field: 'src', source: element.src });
  if (element.originalSrc) sources.push({ field: 'originalSrc', source: element.originalSrc });
  return sources;
};

const withSource = (element: DesignElement, { field, source }: PhotoSource): DesignElement => {
  if (element.type === 'text' && field === 'photoFill') return { ...element, photoFill: source };
  if (element.type === 'image' && field === 'src') return { ...element, src: source };
  if (element.type === 'image' && field === 'originalSrc') return { ...element, originalSrc: source };
  return element;
};

const toStoredElement = (designId: string, element: DesignElement): DesignElement => {
  return readSources(element)
    .filter(({ source }) => !isPhotoRef(source))
    .reduce(
      (stored, { field }) => withSource(stored, { field, source: toRef(getFieldKey(designId, element.id, field)) }),
      element,
    );
};

const toStoredDocument = (designId: string, document: DesignDocument): DesignDocument => ({
  ...document,
  elements: document.elements.map((element) => toStoredElement(designId, element)),
});

const photoRefUtils = {
  isPhotoRef,
  getFieldKey,
  getRefKey,
  toRef,
  readSources,
  withSource,
  toStoredDocument,
};

export { photoRefUtils };
