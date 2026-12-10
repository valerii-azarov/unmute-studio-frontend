import { useEffect, type RefObject } from 'react';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { photoHistogramUtils, type Histogram } from '../photo/photoHistogramUtils';
import { photoRenderer } from '../photo/photoRenderer';
import type { CropRect, PhotoEdits, PhotoSize } from '../photo/photoTypes';

const MAX_PREVIEW_SIDE = 2048;

type PhotoPreviewOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  image: HTMLImageElement;
  edits: PhotoEdits;
  crop: CropRect;
  displaySize: PhotoSize;
  isOriginal: boolean;
  onHistogram?: (histogram: Histogram) => void;
};

const usePhotoPreview = (options: PhotoPreviewOptions) => {
  const { canvasRef, image, edits, crop, displaySize, isOriginal, onHistogram } = options;
  const { width, height } = displaySize;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width <= 0 || height <= 0) return;

    const frame = requestAnimationFrame(() => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const maxSide = Math.min(MAX_PREVIEW_SIDE, Math.max(width, height) * pixelRatio);
      const source = { width: image.naturalWidth, height: image.naturalHeight };
      const output = photoGeometryUtils.getOutputSize(source, edits, crop, maxSide);
      photoRenderer.render({ source: image, edits, crop, output, target: canvas, isOriginal });
      const histogram = onHistogram && !isOriginal ? photoHistogramUtils.measure(canvas) : null;
      if (histogram) onHistogram?.(histogram);
    });

    return () => cancelAnimationFrame(frame);
  }, [canvasRef, image, edits, crop, width, height, isOriginal, onHistogram]);
};

export { usePhotoPreview };
