import { useMemo } from 'react';
import type { PhotoSource } from '../canvas/ImageNode/utils/imageNodeUtils';
import type { ImageElement } from '../design/types';
import { photoDecorUtils } from '../photo/photoDecorUtils';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoFormUtils } from '../photo/photoFormUtils';
import type { PhotoEdits, PhotoFocus, PhotoForm } from '../photo/photoTypes';

const MAX_DECOR_PIXEL_RATIO = 1.5;

type PhotoDecorOptions = {
  image: PhotoSource | null;
  edits: PhotoEdits | undefined;
  form: PhotoForm;
  fit: ImageElement['fit'];
  focus: PhotoFocus;
  cornerRadius: number;
  width: number;
  height: number;
  renderSide: number;
};

const usePhotoDecor = (options: PhotoDecorOptions) => {
  const { image, edits, form, fit, focus, cornerRadius, width, height, renderSide } = options;

  return useMemo(() => {
    const normalized = photoEditUtils.normalize(edits);
    if (!image || !photoEditUtils.hasDecor(normalized)) return null;

    const pixelRatio = Math.min(MAX_DECOR_PIXEL_RATIO, renderSide / Math.max(width, height));
    const shape = document.createElement('canvas');
    shape.width = Math.max(1, Math.round(width * pixelRatio));
    shape.height = Math.max(1, Math.round(height * pixelRatio));
    const context = shape.getContext('2d');
    if (!context) return null;

    context.scale(pixelRatio, pixelRatio);
    photoFormUtils.draw(context, { image, width, height, fit, focus, cornerRadius, form });
    return photoDecorUtils.draw({ shape, size: { width, height }, decor: normalized.decor, unit: 1, pixelRatio });
  }, [image, edits, form, fit, focus, cornerRadius, width, height, renderSide]);
};

export { usePhotoDecor };
