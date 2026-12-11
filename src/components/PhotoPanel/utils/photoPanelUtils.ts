import type { DesignDocument, ImageElement } from '../../../design/types';

const isPhoto = (element: DesignDocument['elements'][number]): element is ImageElement => {
  return element.type === 'image' && Boolean(element.src);
};

const getUsedPhotos = (document: DesignDocument) => {
  const sources = document.elements.filter(isPhoto).map((element) => element.originalSrc ?? element.src);
  return [...new Set(sources)];
};

const photoPanelUtils = {
  getUsedPhotos,
};

export { photoPanelUtils };
