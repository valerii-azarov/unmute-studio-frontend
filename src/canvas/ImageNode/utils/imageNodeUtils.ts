import type { ImageElement } from '../../../design/types';
import type { PhotoFocus, PhotoSize } from '../../../photo/photoTypes';

const CENTER = 50;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const DEFAULT_FOCUS: PhotoFocus = { x: CENTER, y: CENTER, zoom: MIN_ZOOM };

type PhotoSource = HTMLImageElement | HTMLCanvasElement;

type FocusSource = Pick<ImageElement, 'focusY' | 'focusX' | 'zoom'>;

const getSourceSize = (source: PhotoSource): PhotoSize => {
  if (source instanceof HTMLImageElement) return { width: source.naturalWidth || 1, height: source.naturalHeight || 1 };
  return { width: source.width || 1, height: source.height || 1 };
};

const getFocus = ({ focusX, focusY, zoom }: FocusSource): PhotoFocus => ({
  x: focusX ?? CENTER,
  y: focusY,
  zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom ?? MIN_ZOOM)),
});

const getCoverCrop = (source: PhotoSource, width: number, height: number, focus: PhotoFocus) => {
  const { width: naturalWidth, height: naturalHeight } = getSourceSize(source);
  const boxRatio = width / height;
  const isWider = naturalWidth / naturalHeight > boxRatio;
  const coverWidth = isWider ? naturalHeight * boxRatio : naturalWidth;
  const coverHeight = isWider ? naturalHeight : naturalWidth / boxRatio;
  const cropWidth = coverWidth / focus.zoom;
  const cropHeight = coverHeight / focus.zoom;
  return {
    x: ((naturalWidth - cropWidth) * focus.x) / 100,
    y: ((naturalHeight - cropHeight) * focus.y) / 100,
    width: cropWidth,
    height: cropHeight,
  };
};

const getFullRect = (source: PhotoSource, width: number, height: number, focus: PhotoFocus) => {
  const { width: naturalWidth, height: naturalHeight } = getSourceSize(source);
  const crop = getCoverCrop(source, width, height, focus);
  const scale = width / crop.width;
  return { x: -crop.x * scale, y: -crop.y * scale, width: naturalWidth * scale, height: naturalHeight * scale };
};

const getContainRect = (source: PhotoSource, width: number, height: number) => {
  const { width: naturalWidth, height: naturalHeight } = getSourceSize(source);
  const scale = Math.min(width / naturalWidth, height / naturalHeight);
  const drawWidth = naturalWidth * scale;
  const drawHeight = naturalHeight * scale;
  return { x: (width - drawWidth) / 2, y: (height - drawHeight) / 2, width: drawWidth, height: drawHeight };
};

const imageNodeUtils = {
  DEFAULT_FOCUS,
  MIN_ZOOM,
  MAX_ZOOM,
  getSourceSize,
  getFocus,
  getCoverCrop,
  getFullRect,
  getContainRect,
};

export { imageNodeUtils, type PhotoSource };
