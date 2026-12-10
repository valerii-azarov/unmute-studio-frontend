import type { PhotoSize } from '../../../photo/photoTypes';

type PhotoSource = HTMLImageElement | HTMLCanvasElement;

const getSourceSize = (source: PhotoSource): PhotoSize => {
  if (source instanceof HTMLImageElement) return { width: source.naturalWidth || 1, height: source.naturalHeight || 1 };
  return { width: source.width || 1, height: source.height || 1 };
};

const getCoverCrop = (source: PhotoSource, width: number, height: number, focusY: number) => {
  const { width: naturalWidth, height: naturalHeight } = getSourceSize(source);
  const boxRatio = width / height;

  if (naturalWidth / naturalHeight > boxRatio) {
    const cropWidth = naturalHeight * boxRatio;
    return { x: (naturalWidth - cropWidth) / 2, y: 0, width: cropWidth, height: naturalHeight };
  }

  const cropHeight = naturalWidth / boxRatio;
  return { x: 0, y: ((naturalHeight - cropHeight) * focusY) / 100, width: naturalWidth, height: cropHeight };
};

const getContainRect = (source: PhotoSource, width: number, height: number) => {
  const { width: naturalWidth, height: naturalHeight } = getSourceSize(source);
  const scale = Math.min(width / naturalWidth, height / naturalHeight);
  const drawWidth = naturalWidth * scale;
  const drawHeight = naturalHeight * scale;
  return { x: (width - drawWidth) / 2, y: (height - drawHeight) / 2, width: drawWidth, height: drawHeight };
};

const imageNodeUtils = {
  getSourceSize,
  getCoverCrop,
  getContainRect,
};

export { imageNodeUtils, type PhotoSource };
