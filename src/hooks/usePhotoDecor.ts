import { useMemo } from 'react';
import { imageNodeUtils, type PhotoSource } from '../canvas/ImageNode/utils/imageNodeUtils';
import type { ImageElement } from '../design/types';
import { photoDecorUtils } from '../photo/photoDecorUtils';
import { photoEditUtils } from '../photo/photoEditUtils';
import type { PhotoEdits } from '../photo/photoTypes';

const MAX_DECOR_PIXEL_RATIO = 1.5;

type PhotoDecorOptions = {
  image: PhotoSource | null;
  edits: PhotoEdits | undefined;
  fit: ImageElement['fit'];
  focusY: number;
  cornerRadius: number;
  width: number;
  height: number;
  renderSide: number;
};

const getRects = ({ image, fit, focusY, width, height }: PhotoDecorOptions & { image: PhotoSource }) => {
  if (fit === 'contain') {
    const source = imageNodeUtils.getSourceSize(image);
    return { sourceRect: { x: 0, y: 0, ...source }, drawRect: imageNodeUtils.getContainRect(image, width, height) };
  }
  return {
    sourceRect: imageNodeUtils.getCoverCrop(image, width, height, focusY),
    drawRect: { x: 0, y: 0, width, height },
  };
};

const usePhotoDecor = (options: PhotoDecorOptions) => {
  const { image, edits, fit, focusY, cornerRadius, width, height, renderSide } = options;

  return useMemo(() => {
    const normalized = photoEditUtils.normalize(edits);
    if (!image || !photoEditUtils.hasDecor(normalized)) return null;

    const pixelRatio = Math.min(MAX_DECOR_PIXEL_RATIO, renderSide / Math.max(width, height));
    const size = { width, height };
    const { sourceRect, drawRect } = getRects({ image, edits, fit, focusY, cornerRadius, width, height, renderSide });
    const shape = photoDecorUtils.createSilhouette({
      source: image,
      sourceRect,
      drawRect,
      size,
      cornerRadius,
      pixelRatio,
    });
    return photoDecorUtils.draw({ shape, size, decor: normalized.decor, unit: 1, pixelRatio });
  }, [image, edits, fit, focusY, cornerRadius, width, height, renderSide]);
};

export { usePhotoDecor };
