import { useEffect, type RefObject } from 'react';
import { photoDecorUtils } from '../photo/photoDecorUtils';
import { photoEditUtils } from '../photo/photoEditUtils';
import { photoGeometryUtils } from '../photo/photoGeometryUtils';
import { photoHistogramUtils, type Histogram } from '../photo/photoHistogramUtils';
import { photoRenderer } from '../photo/photoRenderer';
import type { CropRect, PhotoEdits, PhotoSize } from '../photo/photoTypes';

const MAX_PREVIEW_SIDE = 2048;

type PhotoPreviewOptions = {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  decorRef: RefObject<HTMLCanvasElement | null>;
  originalRef: RefObject<HTMLCanvasElement | null>;
  isSplit: boolean;
  decorUnit: number;
  image: HTMLImageElement;
  edits: PhotoEdits;
  crop: CropRect;
  displaySize: PhotoSize;
  isOriginal: boolean;
  onHistogram?: (histogram: Histogram) => void;
};

type DecorDrawOptions = {
  decorCanvas: HTMLCanvasElement | null;
  shape: HTMLCanvasElement;
  edits: PhotoEdits;
  size: PhotoSize;
  unit: number;
  pixelRatio: number;
  isHidden: boolean;
};

const drawDecor = ({ decorCanvas, shape, edits, size, unit, pixelRatio, isHidden }: DecorDrawOptions) => {
  if (!decorCanvas) return;

  const decor =
    isHidden || !photoEditUtils.hasDecor(edits)
      ? null
      : photoDecorUtils.draw({ shape, size, decor: edits.decor, unit, pixelRatio });
  decorCanvas.style.display = decor ? 'block' : 'none';
  if (!decor) return;

  decorCanvas.width = decor.canvas.width;
  decorCanvas.height = decor.canvas.height;
  decorCanvas.getContext('2d')?.drawImage(decor.canvas, 0, 0);
  Object.assign(decorCanvas.style, {
    left: `${-decor.padding}px`,
    top: `${-decor.padding}px`,
    width: `${size.width + decor.padding * 2}px`,
    height: `${size.height + decor.padding * 2}px`,
  });
};

const usePhotoPreview = (options: PhotoPreviewOptions) => {
  const {
    canvasRef,
    decorRef,
    originalRef,
    isSplit,
    decorUnit,
    image,
    edits,
    crop,
    displaySize,
    isOriginal,
    onHistogram,
  } = options;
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
      const original = isSplit ? originalRef.current : null;
      if (original) photoRenderer.render({ source: image, edits, crop, output, target: original, isOriginal: true });
      drawDecor({
        decorCanvas: decorRef.current,
        shape: canvas,
        edits,
        size: { width, height },
        unit: decorUnit,
        pixelRatio,
        isHidden: isOriginal,
      });
      const histogram = onHistogram && !isOriginal ? photoHistogramUtils.measure(canvas) : null;
      if (histogram) onHistogram?.(histogram);
    });

    return () => cancelAnimationFrame(frame);
  }, [
    canvasRef,
    decorRef,
    originalRef,
    isSplit,
    decorUnit,
    image,
    edits,
    crop,
    width,
    height,
    isOriginal,
    onHistogram,
  ]);
};

export { usePhotoPreview };
